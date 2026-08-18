import { Prisma } from "@prisma/client"
import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { isValidPhoneNumber } from "@/lib/utils"

const updateDoctorSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  specialization: z.string().min(1).optional(),
  phoneNumber: z.string().refine(isValidPhoneNumber, "Enter a valid phone number").optional(),
})

type Params = { params: Promise<{ id: string }> }

// GET /api/doctors/[id] — any authenticated user
export async function GET(_req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // No patient roster here deliberately — GET is "any authenticated user"
    // per BACKEND.md, so returning assigned patients' names/ids on a public
    // doctor-detail lookup would disclose treatment relationships to
    // unrelated viewers.
    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        user: { select: { email: true } },
      },
    })

    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
    }

    return NextResponse.json(doctor)
  } catch (error) {
    logger.error("GET /api/doctors/[id]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PATCH /api/doctors/[id] — DOCTOR, self only
export async function PATCH(req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (session.user.role !== "DOCTOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id } = await params
    const doctor = await prisma.doctor.findUnique({ where: { id } })
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
    }
    if (doctor.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const parsed = updateDoctorSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const updated = await prisma.doctor.update({ where: { id }, data: parsed.data })
    return NextResponse.json(updated)
  } catch (error) {
    logger.error("PATCH /api/doctors/[id]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE /api/doctors/[id] — DOCTOR, self only
export async function DELETE(_req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (session.user.role !== "DOCTOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id } = await params
    const doctor = await prisma.doctor.findUnique({ where: { id } })
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
    }
    if (doctor.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Delete the parent User (cascades to Doctor via schema's onDelete:
    // Cascade on Doctor.user) rather than deleting Doctor alone — otherwise
    // the User row survives, the account can still log in, and the email
    // stays permanently unavailable for re-registration.
    await prisma.user.delete({ where: { id: doctor.userId } })
    return NextResponse.json({ message: "Doctor deleted" })
  } catch (error) {
    // Medication/Prescription keep onDelete: Restrict deliberately (see plan
    // Phase D4) — a doctor with prescribing history can't be silently
    // cascade-deleted, so surface the FK violation as a clear 409.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return NextResponse.json(
        { error: "Cannot delete doctor with existing medication or prescription history" },
        { status: 409 },
      )
    }
    logger.error("DELETE /api/doctors/[id]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

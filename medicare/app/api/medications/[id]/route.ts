import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { requireDoctorAssignment } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { isValidDateString } from "@/lib/utils"

const updateMedicationSchema = z.object({
  name: z.string().min(1).optional(),
  dosage: z.string().min(1).optional(),
  frequency: z.string().min(1).optional(),
  instructions: z.string().optional(),
  endDate: z.string().refine(isValidDateString, "Invalid date").optional(),
  status: z.enum(["ACTIVE", "COMPLETED", "CANCELLED"]).optional(),
})

type Params = { params: Promise<{ id: string }> }

// PATCH /api/medications/[id] — alter a medication course; only the
// assigned doctor for this medication's patient
export async function PATCH(req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const medication = await prisma.medication.findUnique({ where: { id } })
    if (!medication) {
      return NextResponse.json({ error: "Medication not found" }, { status: 404 })
    }

    const authResult = await requireDoctorAssignment(session, medication.patientId)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const body = await req.json()
    const parsed = updateMedicationSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const updated = await prisma.medication.update({
      where: { id },
      data: {
        ...parsed.data,
        ...(parsed.data.endDate && { endDate: new Date(parsed.data.endDate) }),
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    logger.error("PATCH /api/medications/[id]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE /api/medications/[id] — soft-cancel; only the assigned doctor for
// this medication's patient
export async function DELETE(_req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const medication = await prisma.medication.findUnique({ where: { id } })
    if (!medication) {
      return NextResponse.json({ error: "Medication not found" }, { status: 404 })
    }

    const authResult = await requireDoctorAssignment(session, medication.patientId)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const updated = await prisma.medication.update({
      where: { id },
      data: { status: "CANCELLED" },
    })

    return NextResponse.json(updated)
  } catch (error) {
    logger.error("DELETE /api/medications/[id]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { requireDoctorAssignment, requirePatientSelfOrAssignedDoctor } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { isValidPhoneNumber } from "@/lib/utils"

const updatePatientSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phoneNumber: z.string().refine(isValidPhoneNumber, "Enter a valid phone number").optional(),
  address: z.string().optional(),
})

type Params = { params: Promise<{ id: string }> }

// GET /api/patients/[id] — self or assigned doctor only
export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelfOrAssignedDoctor(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        user: { select: { email: true } },
        doctors: {
          include: {
            doctor: {
              select: { firstName: true, lastName: true, specialization: true },
            },
          },
        },
        medications: true,
        reports: true,
        prescriptions: true,
      },
    })

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 })
    }

    return NextResponse.json(patient)
  } catch (error) {
    logger.error("GET /api/patients/[id]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PATCH /api/patients/[id] — self or assigned doctor only
export async function PATCH(req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelfOrAssignedDoctor(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const body = await req.json()
    const parsed = updatePatientSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const patient = await prisma.patient.update({ where: { id }, data: parsed.data })
    return NextResponse.json(patient)
  } catch (error) {
    logger.error("PATCH /api/patients/[id]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// DELETE /api/patients/[id] — soft delete, only a doctor assigned to this
// patient. Sets deactivatedAt instead of removing the row, preserving every
// cascade-linked Medication/Prescription/MedicalReport/MedicalProfile —
// medical history is never hard-deleted, matching the single-medication
// soft-cancel pattern already used by DELETE /api/medications/[id].
export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requireDoctorAssignment(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const patient = await prisma.patient.update({
      where: { id },
      data: { deactivatedAt: new Date() },
    })

    return NextResponse.json({ message: "Patient deactivated", patient })
  } catch (error) {
    logger.error("DELETE /api/patients/[id]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { requireDoctorAssignment, requirePatientSelfOrAssignedDoctor } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { isValidDateString } from "@/lib/utils"

const createPrescriptionSchema = z.object({
  fileUrl: z.string().optional(),
  rawText: z.string().optional(),
  notes: z.string().optional(),
  issuedAt: z.string().refine(isValidDateString, "Invalid date"),
})

type Params = { params: Promise<{ id: string }> }

// GET /api/patients/[id]/prescriptions — self or assigned doctor only
export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelfOrAssignedDoctor(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const prescriptions = await prisma.prescription.findMany({
      where: { patientId: id },
      orderBy: { issuedAt: "desc" },
      include: {
        doctor: { select: { firstName: true, lastName: true, specialization: true } },
      },
    })

    return NextResponse.json(prescriptions)
  } catch (error) {
    logger.error("GET /api/patients/[id]/prescriptions", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/patients/[id]/prescriptions — assigned doctor only; doctorId is
// always derived from the session, never trusted from the request body
export async function POST(req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requireDoctorAssignment(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }
    if (!authResult.value.doctor.isVerified) {
      return NextResponse.json(
        { error: "Account pending verification" },
        { status: 403 },
      )
    }

    const body = await req.json()
    const parsed = createPrescriptionSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const { fileUrl, rawText, notes, issuedAt } = parsed.data

    const prescription = await prisma.prescription.create({
      data: {
        patientId: id,
        doctorId: authResult.value.doctor.id,
        fileUrl,
        rawText,
        notes,
        issuedAt: new Date(issuedAt),
      },
    })

    return NextResponse.json(prescription, { status: 201 })
  } catch (error) {
    logger.error("POST /api/patients/[id]/prescriptions", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

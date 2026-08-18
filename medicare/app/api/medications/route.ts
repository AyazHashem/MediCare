import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { getDoctorRecord, getPatientRecord, requireDoctorAssignment } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { isValidDateString } from "@/lib/utils"

const createMedicationSchema = z.object({
  patientId: z.string(),
  name: z.string().min(1),
  dosage: z.string().min(1),
  frequency: z.string().min(1),
  instructions: z.string().optional(),
  startDate: z.string().refine(isValidDateString, "Invalid date"),
  endDate: z.string().refine(isValidDateString, "Invalid date").nullable().optional(),
})

// GET /api/medications — role-filtered list (doctors: their assigned
// medications; patients: their own)
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role === "DOCTOR") {
      const doctor = await getDoctorRecord(session.user.id)
      if (!doctor) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
      }
      const medications = await prisma.medication.findMany({
        where: { doctorId: doctor.id },
        orderBy: { startDate: "desc" },
        include: { patient: { select: { firstName: true, lastName: true } } },
      })
      return NextResponse.json(medications)
    }

    if (session.user.role === "PATIENT") {
      const patient = await getPatientRecord(session.user.id)
      if (!patient) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 })
      }
      const medications = await prisma.medication.findMany({
        where: { patientId: patient.id },
        orderBy: { startDate: "desc" },
        include: { doctor: { select: { firstName: true, lastName: true } } },
      })
      return NextResponse.json(medications)
    }

    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  } catch (error) {
    logger.error("GET /api/medications", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/medications — DOCTOR only; requires an existing DoctorPatient
// link between the caller and the target patient
export async function POST(req: Request) {
  try {
    const session = await auth()
    const body = await req.json()
    const parsed = createMedicationSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const { patientId, name, dosage, frequency, instructions, startDate, endDate } = parsed.data

    const authResult = await requireDoctorAssignment(session, patientId)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }
    if (!authResult.value.doctor.isVerified) {
      return NextResponse.json(
        { error: "Account pending verification" },
        { status: 403 },
      )
    }

    const medication = await prisma.medication.create({
      data: {
        patientId,
        doctorId: authResult.value.doctor.id,
        name,
        dosage,
        frequency,
        instructions,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
      },
    })

    return NextResponse.json(medication, { status: 201 })
  } catch (error) {
    logger.error("POST /api/medications", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

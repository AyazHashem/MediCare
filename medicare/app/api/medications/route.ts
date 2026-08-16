import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"

const createMedicationSchema = z.object({
  patientId: z.string(),
  doctorId: z.string(),
  name: z.string().min(1),
  dosage: z.string().min(1),
  frequency: z.string().min(1),
  instructions: z.string().optional(),
  startDate: z.string(),
  endDate: z.string().nullable().optional(),
})

// GET /api/medications — role-filtered medications list
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    let whereClause = {}

    if (session.user.role === "PATIENT") {
      const patient = await prisma.patient.findUnique({
        where: { userId: session.user.id },
      })
      if (!patient) {
        return NextResponse.json({ error: "Patient record not found" }, { status: 404 })
      }
      whereClause = { patientId: patient.id }
    } else if (session.user.role === "DOCTOR") {
      const doctor = await prisma.doctor.findUnique({
        where: { userId: session.user.id },
      })
      if (!doctor) {
        return NextResponse.json({ error: "Doctor record not found" }, { status: 404 })
      }
      whereClause = { doctorId: doctor.id }
    }

    const medications = await prisma.medication.findMany({
      where: whereClause,
      orderBy: { startDate: "desc" },
      include: {
        doctor: {
          select: { firstName: true, lastName: true, specialization: true },
        },
        patient: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    })

    return NextResponse.json(medications)
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/medications — assign new medication (Doctor only)
export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "DOCTOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const body = await req.json()
    const parsed = createMedicationSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const {
      patientId,
      doctorId,
      name,
      dosage,
      frequency,
      instructions,
      startDate,
      endDate,
    } = parsed.data

    // Ensure DoctorPatient relationship exists
    const doctorPatient = await prisma.doctorPatient.findUnique({
      where: {
        doctorId_patientId: { doctorId, patientId },
      },
    })

    if (!doctorPatient) {
      await prisma.doctorPatient.create({
        data: { doctorId, patientId },
      })
    }

    const medication = await prisma.medication.create({
      data: {
        patientId,
        doctorId,
        name,
        dosage,
        frequency,
        instructions,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        status: "ACTIVE",
        fromScan: false,
      },
      include: {
        doctor: {
          select: { firstName: true, lastName: true, specialization: true },
        },
        patient: {
          select: { firstName: true, lastName: true },
        },
      },
    })

    return NextResponse.json(medication, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
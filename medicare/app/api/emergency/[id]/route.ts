import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"

type Params = { params: Promise<{ id: string }> }

// GET /api/emergency/[id] — public endpoint, no auth required
export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params

    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        medicalProfile: true,
        medications: {
          where: { status: "ACTIVE" },
          include: {
            doctor: {
              select: { firstName: true, lastName: true, specialization: true },
            },
          },
        },
      },
    })

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 })
    }

    // Only return what emergency services need — nothing more
    const emergencyPayload = {
      name: `${patient.firstName} ${patient.lastName}`,
      dateOfBirth: patient.dateOfBirth,
      bloodGroup: patient.medicalProfile?.bloodGroup ?? "Unknown",
      allergies: patient.medicalProfile?.allergies ?? [],
      chronicConditions: patient.medicalProfile?.chronicConditions ?? [],
      hereditaryDiseases: patient.medicalProfile?.hereditaryDiseases ?? [],
      emergencyContact: patient.medicalProfile?.emergencyContact ?? null,
      emergencyPhone: patient.medicalProfile?.emergencyPhone ?? null,
      activeMedications: patient.medications.map((med) => ({
        name: med.name,
        dosage: med.dosage,
        frequency: med.frequency,
        instructions: med.instructions,
        prescribedBy: `Dr. ${med.doctor.firstName} ${med.doctor.lastName}`,
        specialty: med.doctor.specialization,
        endDate: med.endDate,
      })),
    }

    return NextResponse.json(emergencyPayload)
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
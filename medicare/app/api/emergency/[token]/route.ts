import { NextResponse } from "next/server"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { checkRateLimit, getClientIp } from "@/lib/rateLimit"

type Params = { params: Promise<{ token: string }> }

// GET /api/emergency/[token] — public endpoint, no auth required. Keyed on
// Patient.emergencyToken (a revocable, high-entropy value) rather than
// Patient.id, so access can be rotated without exposing a permanent,
// guessable identifier. Rate-limited since this is the one route that
// cannot be protected by authentication by design.
export async function GET(req: Request, { params }: Params) {
  try {
    const { allowed } = checkRateLimit(`emergency:${getClientIp(req)}`, {
      limit: 20,
      windowMs: 60_000,
    })
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 })
    }

    const { token } = await params

    const patient = await prisma.patient.findUnique({
      where: { emergencyToken: token },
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
      return NextResponse.json({ error: "Not found" }, { status: 404 })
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
    logger.error("GET /api/emergency/[token]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

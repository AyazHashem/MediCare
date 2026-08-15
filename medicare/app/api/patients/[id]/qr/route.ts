import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import QRCode from "qrcode"

type Params = { params: Promise<{ id: string }> }

// GET /api/patients/[id]/qr — generate QR code as base64 PNG
export async function GET(_req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    // Fetch all critical patient data
    const patient = await prisma.patient.findUnique({
      where: { id },
      include: {
        user: { select: { email: true } },
        medicalProfile: true,
        medications: {
          where: { status: "ACTIVE" },
          include: {
            doctor: { select: { firstName: true, lastName: true } },
          },
        },
      },
    })

    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 })
    }

    // Build the emergency data payload
    const emergencyData = {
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
        prescribedBy: `Dr. ${med.doctor.firstName} ${med.doctor.lastName}`,
        endDate: med.endDate,
      })),
      generatedAt: new Date().toISOString(),
    }

    // Encode as a URL pointing to the public emergency page
    // Emergency services scan this and land on a readable page — no login required
    const emergencyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/emergency/${id}`

    // Generate QR code as base64 PNG
    const qrCodeBase64 = await QRCode.toDataURL(emergencyUrl, {
      errorCorrectionLevel: "H", // highest error correction for reliability
      width: 400,
      margin: 2,
      color: {
        dark: "#1a2e2b",
        light: "#ffffff",
      },
    })

    return NextResponse.json({
      qrCode: qrCodeBase64,
      emergencyUrl,
      patientName: `${patient.firstName} ${patient.lastName}`,
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
import { randomUUID } from "node:crypto"
import { NextResponse } from "next/server"
import QRCode from "qrcode"
import { auth } from "@/lib/auth"
import { requirePatientSelfOrAssignedDoctor } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"

type Params = { params: Promise<{ id: string }> }

async function buildQrPayload(patient: { firstName: string; lastName: string }, emergencyToken: string) {
  const emergencyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/emergency/${emergencyToken}`

  const qrCodeBase64 = await QRCode.toDataURL(emergencyUrl, {
    errorCorrectionLevel: "H",
    width: 400,
    margin: 2,
    color: { dark: "#1a2e2b", light: "#ffffff" },
  })

  return {
    qrCode: qrCodeBase64,
    emergencyUrl,
    patientName: `${patient.firstName} ${patient.lastName}`,
  }
}

// GET /api/patients/[id]/qr — generate QR code as base64 PNG; self or
// assigned doctor only
export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelfOrAssignedDoctor(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const { patient } = authResult.value

    // Lazily issue a revocable emergency token the first time a QR is
    // requested — the public /emergency page is keyed on this, not the
    // internal Patient.id, so the link can be rotated without exposing a
    // permanent, guessable identifier.
    const emergencyToken = patient.emergencyToken ?? randomUUID()
    if (!patient.emergencyToken) {
      await prisma.patient.update({ where: { id }, data: { emergencyToken } })
    }

    const result = await buildQrPayload(patient, emergencyToken)
    return NextResponse.json(result)
  } catch (error) {
    logger.error("GET /api/patients/[id]/qr", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/patients/[id]/qr — rotate the emergency token, invalidating any
// previously issued QR/link; self or assigned doctor only
export async function POST(_req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelfOrAssignedDoctor(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const { patient } = authResult.value
    const emergencyToken = randomUUID()
    await prisma.patient.update({ where: { id }, data: { emergencyToken } })

    const result = await buildQrPayload(patient, emergencyToken)
    return NextResponse.json(result)
  } catch (error) {
    logger.error("POST /api/patients/[id]/qr", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

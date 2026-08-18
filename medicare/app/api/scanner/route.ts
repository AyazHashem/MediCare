import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { requireDoctorAssignment } from "@/lib/authz"
import { extractTextFromImage } from "@/lib/gcv"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { checkRateLimit } from "@/lib/rateLimit"
import { isValidDateString } from "@/lib/utils"
import { parseRxText } from "@/lib/rxParser"

const confirmSchema = z.object({
  patientId: z.string(),
  parsedData: z.object({
    drugName: z.string(),
    dosage: z.string(),
    frequency: z.string(),
    startDate: z.string().refine(isValidDateString, "Invalid date"),
    endDate: z.string().refine(isValidDateString, "Invalid date").nullable(),
    rawText: z.string(),
  }),
})

// POST /api/scanner — upload image, extract and parse text. Rate-limited:
// this calls billed Google Cloud Vision on every request.
export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { allowed } = checkRateLimit(`scanner:${session.user.id}`, {
      limit: 10,
      windowMs: 60_000,
    })
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 })
    }

    const formData = await req.formData()
    const file = formData.get("image") as File | null

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/tiff"]
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Use JPEG, PNG, WEBP, or TIFF" },
        { status: 400 },
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const rawText = await extractTextFromImage(buffer)
    if (!rawText) {
      return NextResponse.json({ error: "Could not extract text from image" }, { status: 422 })
    }

    const parsed = parseRxText(rawText)

    return NextResponse.json({ success: true, parsed })
  } catch (error) {
    logger.error("POST /api/scanner", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PUT /api/scanner — confirm parsed prescription and save to DB. The
// prescribing doctor is always derived from the session via
// requireDoctorAssignment, never trusted from the request body — this
// previously accepted a client-supplied doctorId, letting any authenticated
// account (including a patient) forge a prescription under another
// clinician's name.
export async function PUT(req: Request) {
  try {
    const session = await auth()
    const body = await req.json()
    const parsed = confirmSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const { patientId, parsedData } = parsed.data

    const authResult = await requireDoctorAssignment(session, patientId)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }
    if (!authResult.value.doctor.isVerified) {
      return NextResponse.json({ error: "Account pending verification" }, { status: 403 })
    }

    const startDate = new Date(parsedData.startDate)
    const endDate = parsedData.endDate ? new Date(parsedData.endDate) : null
    const today = new Date()

    if (endDate && endDate < today) {
      return NextResponse.json(
        { error: "This prescription course has already ended" },
        { status: 409 },
      )
    }

    const doctorId = authResult.value.doctor.id

    const prescription = await prisma.prescription.create({
      data: { patientId, doctorId, rawText: parsedData.rawText, issuedAt: startDate },
    })

    const medication = await prisma.medication.create({
      data: {
        patientId,
        doctorId,
        name: parsedData.drugName,
        dosage: parsedData.dosage,
        frequency: parsedData.frequency,
        startDate,
        endDate,
        fromScan: true,
        status: "ACTIVE",
      },
    })

    return NextResponse.json({ prescription, medication }, { status: 201 })
  } catch (error) {
    logger.error("PUT /api/scanner", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

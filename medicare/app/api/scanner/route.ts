import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { extractTextFromImage } from "@/lib/gcv"
import { parseRxText } from "@/lib/rxParser"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const confirmSchema = z.object({
  patientId: z.string(),
  doctorId: z.string(),
  parsedData: z.object({
    drugName: z.string(),
    dosage: z.string(),
    frequency: z.string(),
    startDate: z.string(),
    endDate: z.string().nullable(),
    rawText: z.string(),
  }),
})

// POST /api/scanner/scan — upload image, extract and parse text
export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await req.formData()
    const file = formData.get("image") as File | null

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 })
    }

    // Validate file type
    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/tiff"]
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Invalid file type. Use JPEG, PNG, WEBP, or TIFF" },
        { status: 400 }
      )
    }

    // Convert file to buffer for GCV
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Extract text via Google Cloud Vision
    const rawText = await extractTextFromImage(buffer)

    if (!rawText) {
      return NextResponse.json(
        { error: "Could not extract text from image" },
        { status: 422 }
      )
    }

    // Parse extracted text into structured prescription
    const parsed = parseRxText(rawText)

    return NextResponse.json({
      success: true,
      parsed,
    })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PUT /api/scanner — confirm parsed prescription and save to DB
export async function PUT(req: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const parsed = confirmSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
    }

    const { patientId, doctorId, parsedData } = parsed.data

    const startDate = new Date(parsedData.startDate)
    const endDate = parsedData.endDate ? new Date(parsedData.endDate) : null
    const today = new Date()

    // Only add medication if course is not already over
    if (endDate && endDate < today) {
      return NextResponse.json(
        { error: "This prescription course has already ended" },
        { status: 409 }
      )
    }

    // Save prescription record
    const prescription = await prisma.prescription.create({
      data: {
        patientId,
        doctorId,
        rawText: parsedData.rawText,
        issuedAt: startDate,
      },
    })

    // Save as active medication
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
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
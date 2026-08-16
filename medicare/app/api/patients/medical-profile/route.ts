import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"

const medicalProfileSchema = z.object({
  patientId: z.string().optional(),
  bloodGroup: z.string().optional(),
  allergies: z.array(z.string()).optional().default([]),
  chronicConditions: z.array(z.string()).optional().default([]),
  hereditaryDiseases: z.array(z.string()).optional().default([]),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
})

// GET /api/patients/medical-profile?id=patientId
export async function GET(req: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const id = searchParams.get("id") || (session.user.role === "PATIENT" ? session.user.id : null)

    if (!id) {
      return NextResponse.json({ error: "Patient ID is required" }, { status: 400 })
    }

    const profile = await prisma.medicalProfile.findUnique({
      where: { patientId: id },
      include: {
        patient: {
          select: { firstName: true, lastName: true },
        },
      },
    })

    if (!profile) {
      return NextResponse.json({ error: "Medical profile not found" }, { status: 404 })
    }

    return NextResponse.json(profile)
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/patients/medical-profile — create profile
export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const parsed = medicalProfileSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const patientId = parsed.data.patientId || (session.user.role === "PATIENT" ? session.user.id : null)
    if (!patientId) {
      return NextResponse.json({ error: "Patient ID is required" }, { status: 400 })
    }

    const { patientId: _pid, ...data } = parsed.data

    const profile = await prisma.medicalProfile.create({
      data: {
        patientId,
        ...data,
      },
    })

    return NextResponse.json(profile, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PATCH /api/patients/medical-profile — update or create profile
export async function PATCH(req: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const parsed = medicalProfileSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const patientId = parsed.data.patientId || (session.user.role === "PATIENT" ? session.user.id : null)
    if (!patientId) {
      return NextResponse.json({ error: "Patient ID is required" }, { status: 400 })
    }

    const { patientId: _pid, ...data } = parsed.data

    const profile = await prisma.medicalProfile.upsert({
      where: { patientId },
      update: data,
      create: {
        patientId,
        ...data,
      },
    })

    return NextResponse.json(profile)
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
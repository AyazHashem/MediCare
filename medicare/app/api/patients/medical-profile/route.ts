import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"

const medicalProfileSchema = z.object({
  bloodGroup: z.string().optional(),
  allergies: z.array(z.string()).optional().default([]),
  chronicConditions: z.array(z.string()).optional().default([]),
  hereditaryDiseases: z.array(z.string()).optional().default([]),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().optional(),
})

type Params = { params: Promise<{ id: string }> }

// GET /api/patients/[id]/medical-profile
export async function GET(_req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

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

// POST /api/patients/[id]/medical-profile — create profile
export async function POST(req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await req.json()
    const parsed = medicalProfileSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
    }

    const profile = await prisma.medicalProfile.create({
      data: {
        patientId: id,
        ...parsed.data,
      },
    })

    return NextResponse.json(profile, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PATCH /api/patients/[id]/medical-profile — update profile
export async function PATCH(req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const body = await req.json()
    const parsed = medicalProfileSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
    }

    const profile = await prisma.medicalProfile.upsert({
      where: { patientId: id },
      update: parsed.data,
      create: {
        patientId: id,
        ...parsed.data,
      },
    })

    return NextResponse.json(profile)
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
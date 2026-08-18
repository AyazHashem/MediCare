import { Prisma } from "@prisma/client"
import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { requirePatientSelfOrAssignedDoctor } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { isValidPhoneNumber } from "@/lib/utils"

const medicalProfileSchema = z.object({
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).optional(),
  allergies: z.array(z.string()).optional().default([]),
  chronicConditions: z.array(z.string()).optional().default([]),
  hereditaryDiseases: z.array(z.string()).optional().default([]),
  emergencyContact: z.string().optional(),
  emergencyPhone: z.string().refine(isValidPhoneNumber, "Enter a valid phone number").optional(),
})

type Params = { params: Promise<{ id: string }> }

// GET /api/patients/[id]/medical-profile — self or assigned doctor only
export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelfOrAssignedDoctor(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const profile = await prisma.medicalProfile.findUnique({
      where: { patientId: id },
      include: { patient: { select: { firstName: true, lastName: true } } },
    })

    if (!profile) {
      return NextResponse.json({ error: "Medical profile not found" }, { status: 404 })
    }

    return NextResponse.json(profile)
  } catch (error) {
    logger.error("GET /api/patients/[id]/medical-profile", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/patients/[id]/medical-profile — create profile, self or assigned doctor only
export async function POST(req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelfOrAssignedDoctor(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const body = await req.json()
    const parsed = medicalProfileSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const profile = await prisma.medicalProfile.create({
      data: { patientId: id, ...parsed.data },
    })

    return NextResponse.json(profile, { status: 201 })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        { error: "Medical profile already exists — use PATCH to update it" },
        { status: 409 },
      )
    }
    logger.error("POST /api/patients/[id]/medical-profile", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// PATCH /api/patients/[id]/medical-profile — update profile, self or assigned doctor only
export async function PATCH(req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelfOrAssignedDoctor(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const body = await req.json()
    const parsed = medicalProfileSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const profile = await prisma.medicalProfile.upsert({
      where: { patientId: id },
      update: parsed.data,
      create: { patientId: id, ...parsed.data },
    })

    return NextResponse.json(profile)
  } catch (error) {
    logger.error("PATCH /api/patients/[id]/medical-profile", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

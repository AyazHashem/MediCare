import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"

const createPrescriptionSchema = z.object({
  doctorId: z.string(),
  fileUrl: z.string().url().optional(),
  rawText: z.string().optional(),
  notes: z.string().optional(),
  issuedAt: z.string(),
})

type Params = { params: Promise<{ id: string }> }

// GET /api/patients/[id]/prescriptions
export async function GET(_req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const prescriptions = await prisma.prescription.findMany({
      where: { patientId: id },
      orderBy: { issuedAt: "desc" },
      include: {
        doctor: {
          select: { firstName: true, lastName: true },
        },
      },
    })

    return NextResponse.json(prescriptions)
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/patients/[id]/prescriptions
export async function POST(req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    if (session.user.role !== "DOCTOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id } = await params
    const body = await req.json()
    const parsed = createPrescriptionSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
    }

    const prescription = await prisma.prescription.create({
      data: {
        patientId: id,
        ...parsed.data,
        issuedAt: new Date(parsed.data.issuedAt),
      },
    })

    return NextResponse.json(prescription, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
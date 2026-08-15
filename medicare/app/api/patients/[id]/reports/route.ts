import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"

const createReportSchema = z.object({
  title: z.string().min(1),
  type: z.enum(["LAB", "IMAGING", "CONSULTATION", "OTHER"]),
  fileUrl: z.string().url().optional(),
  notes: z.string().optional(),
  reportedAt: z.string(),
})

type Params = { params: Promise<{ id: string }> }

// GET /api/patients/[id]/reports
export async function GET(_req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const reports = await prisma.medicalReport.findMany({
      where: { patientId: id },
      orderBy: { reportedAt: "desc" },
    })

    return NextResponse.json(reports)
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/patients/[id]/reports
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
    const parsed = createReportSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors }, { status: 400 })
    }

    const report = await prisma.medicalReport.create({
      data: {
        patientId: id,
        ...parsed.data,
        reportedAt: new Date(parsed.data.reportedAt),
      },
    })

    return NextResponse.json(report, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
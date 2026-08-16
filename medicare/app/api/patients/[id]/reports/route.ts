import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { requireDoctorAssignment, requirePatientSelfOrAssignedDoctor } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { isValidDateString } from "@/lib/utils"

const createReportSchema = z.object({
  title: z.string().min(1),
  type: z.enum(["LAB", "IMAGING", "CONSULTATION", "OTHER"]),
  fileUrl: z.string().optional(),
  notes: z.string().optional(),
  reportedAt: z.string().refine(isValidDateString, "Invalid date"),
})

type Params = { params: Promise<{ id: string }> }

// GET /api/patients/[id]/reports — self or assigned doctor only
export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelfOrAssignedDoctor(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const reports = await prisma.medicalReport.findMany({
      where: { patientId: id },
      orderBy: { reportedAt: "desc" },
    })

    return NextResponse.json(reports)
  } catch (error) {
    logger.error("GET /api/patients/[id]/reports", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/patients/[id]/reports — assigned doctor only
export async function POST(req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requireDoctorAssignment(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }
    if (!authResult.value.doctor.isVerified) {
      return NextResponse.json({ error: "Account pending verification" }, { status: 403 })
    }

    const body = await req.json()
    const parsed = createReportSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const { title, type, fileUrl, notes, reportedAt } = parsed.data

    const report = await prisma.medicalReport.create({
      data: { patientId: id, title, type, fileUrl, notes, reportedAt: new Date(reportedAt) },
    })

    return NextResponse.json(report, { status: 201 })
  } catch (error) {
    logger.error("POST /api/patients/[id]/reports", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

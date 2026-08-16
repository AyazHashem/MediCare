import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { requirePatientSelfOrAssignedDoctor } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"

type Params = { params: Promise<{ id: string }> }

// GET /api/patients/[id]/medications — self or assigned doctor only
export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelfOrAssignedDoctor(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const medications = await prisma.medication.findMany({
      where: { patientId: id },
      orderBy: { startDate: "desc" },
      include: { doctor: { select: { firstName: true, lastName: true } } },
    })

    return NextResponse.json(medications)
  } catch (error) {
    logger.error("GET /api/patients/[id]/medications", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

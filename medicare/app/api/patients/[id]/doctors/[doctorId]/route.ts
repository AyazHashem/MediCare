import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { requirePatientSelf } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"

type Params = { params: Promise<{ id: string; doctorId: string }> }

// DELETE /api/patients/[id]/doctors/[doctorId] — patient revokes a
// doctor's access. Patient-initiated only (requirePatientSelf) — a doctor
// can never revoke their own or another doctor's access.
export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { id, doctorId } = await params
    const session = await auth()
    const authResult = await requirePatientSelf(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const existing = await prisma.doctorPatient.findUnique({
      where: { doctorId_patientId: { doctorId, patientId: id } },
    })
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

    await prisma.doctorPatient.delete({
      where: { doctorId_patientId: { doctorId, patientId: id } },
    })

    return NextResponse.json({ message: "Access revoked" })
  } catch (error) {
    logger.error("DELETE /api/patients/[id]/doctors/[doctorId]", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

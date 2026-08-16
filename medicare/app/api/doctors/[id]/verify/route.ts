import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"

type Params = { params: Promise<{ id: string }> }

// PATCH /api/doctors/[id]/verify — ADMIN only. Flips Doctor.isVerified,
// the minimal-viable credential-verification gate: a doctor account can't
// list patients or prescribe/report until an admin approves it here. No
// admin console exists yet — approve via Prisma Studio or this endpoint
// directly with an ADMIN-role session.
export async function PATCH(_req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { id } = await params
    const doctor = await prisma.doctor.update({
      where: { id },
      data: { isVerified: true },
    })

    return NextResponse.json(doctor)
  } catch (error) {
    logger.error("PATCH /api/doctors/[id]/verify", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

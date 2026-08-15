import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"

type Params = { params: Promise<{ id: string }> }

// GET /api/patients/[id]/medications
export async function GET(_req: Request, { params }: Params) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const medications = await prisma.medication.findMany({
      where: { patientId: id },
      orderBy: { startDate: "desc" },
      include: {
        doctor: {
          select: { firstName: true, lastName: true },
        },
      },
    })

    return NextResponse.json(medications)
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
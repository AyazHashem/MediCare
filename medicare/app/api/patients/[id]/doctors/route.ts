import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { requirePatientSelf } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"

const addDoctorSchema = z.object({
  licenseNumber: z.string().min(1),
})

type Params = { params: Promise<{ id: string }> }

// POST /api/patients/[id]/doctors — patient adds a doctor to their care
// team by license number. Patient-initiated only (requirePatientSelf, not
// requirePatientSelfOrAssignedDoctor) — a doctor must never be able to add
// themselves. Only isVerified doctors can be added.
export async function POST(req: Request, { params }: Params) {
  try {
    const { id } = await params
    const session = await auth()
    const authResult = await requirePatientSelf(session, id)
    if (!authResult.ok) {
      return NextResponse.json({ error: authResult.error }, { status: authResult.status })
    }

    const body = await req.json()
    const parsed = addDoctorSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const doctor = await prisma.doctor.findUnique({
      where: { licenseNumber: parsed.data.licenseNumber },
    })
    if (!doctor || !doctor.isVerified) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 })
    }

    const existing = await prisma.doctorPatient.findUnique({
      where: { doctorId_patientId: { doctorId: doctor.id, patientId: id } },
    })
    if (existing) {
      return NextResponse.json({ error: "This doctor is already on your care team" }, { status: 409 })
    }

    const link = await prisma.doctorPatient.create({
      data: { doctorId: doctor.id, patientId: id },
      include: {
        doctor: { select: { firstName: true, lastName: true, specialization: true } },
      },
    })

    return NextResponse.json(link, { status: 201 })
  } catch (error) {
    logger.error("POST /api/patients/[id]/doctors", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

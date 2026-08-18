import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { getDoctorRecord } from "@/lib/authz"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { checkRateLimit, getClientIp } from "@/lib/rateLimit"
import { isValidDateString, isValidPhoneNumber } from "@/lib/utils"

const createPatientSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  dateOfBirth: z.string().refine(isValidDateString, "Invalid date"),
  phoneNumber: z.string().refine(isValidPhoneNumber, "Enter a valid phone number").optional(),
  address: z.string().optional(),
})

// GET /api/patients — DOCTOR only; scoped to the caller's own assigned,
// active (non-deactivated) patients. Requires isVerified — an unverified
// doctor has no business browsing any patient roster.
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    if (session.user.role !== "DOCTOR") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const doctor = await getDoctorRecord(session.user.id)
    if (!doctor) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }
    if (!doctor.isVerified) {
      return NextResponse.json({ error: "Account pending verification" }, { status: 403 })
    }

    const patients = await prisma.patient.findMany({
      where: {
        deactivatedAt: null,
        doctors: { some: { doctorId: doctor.id } },
      },
      include: { user: { select: { email: true } } },
    })

    return NextResponse.json(patients)
  } catch (error) {
    logger.error("GET /api/patients", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/patients — register a new patient
export async function POST(req: Request) {
  try {
    const { allowed } = checkRateLimit(`patient-register:${getClientIp(req)}`, {
      limit: 5,
      windowMs: 60_000,
    })
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 })
    }

    const body = await req.json()
    const parsed = createPatientSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const { email, password, firstName, lastName, dateOfBirth, phoneNumber, address } =
      parsed.data

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 })
    }

    const { hash } = await import("bcryptjs")
    const hashedPassword = await hash(password, 12)

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: "PATIENT",
        patient: {
          create: {
            firstName,
            lastName,
            dateOfBirth: new Date(dateOfBirth),
            phoneNumber,
            address,
          },
        },
      },
      select: {
        id: true,
        email: true,
        role: true,
        patient: {
          select: { id: true, firstName: true, lastName: true, dateOfBirth: true },
        },
      },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    logger.error("POST /api/patients", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

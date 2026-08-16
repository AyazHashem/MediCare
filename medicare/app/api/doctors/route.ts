import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/lib/auth"
import { logger } from "@/lib/logger"
import { prisma } from "@/lib/prisma"
import { checkRateLimit, getClientIp } from "@/lib/rateLimit"
import { isValidPhoneNumber } from "@/lib/utils"

const createDoctorSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  specialization: z.string().min(1),
  licenseNumber: z.string().min(1),
  phoneNumber: z.string().refine(isValidPhoneNumber, "Enter a valid phone number").optional(),
})

const PAGE_LIMIT = 25

// GET /api/doctors — "find a doctor" directory for any authenticated user
// (patient or doctor); excludes unverified doctors and any patient roster
// (that's PHI-adjacent and not this route's purpose), paginated
export async function GET(req: Request) {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const page = Math.max(1, Number(searchParams.get("page")) || 1)

    const doctors = await prisma.doctor.findMany({
      where: { isVerified: true },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        specialization: true,
        licenseNumber: true,
        user: { select: { email: true } },
      },
      skip: (page - 1) * PAGE_LIMIT,
      take: PAGE_LIMIT,
      orderBy: { lastName: "asc" },
    })

    return NextResponse.json(doctors)
  } catch (error) {
    logger.error("GET /api/doctors", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/doctors — register a new doctor; always created unverified
// (Doctor.isVerified defaults false) until an ADMIN approves via
// PATCH /api/doctors/[id]/verify — see the DELETE handler's sibling route.
export async function POST(req: Request) {
  try {
    const { allowed } = checkRateLimit(`doctor-register:${getClientIp(req)}`, {
      limit: 5,
      windowMs: 60_000,
    })
    if (!allowed) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 })
    }

    const body = await req.json()
    const parsed = createDoctorSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const { email, password, firstName, lastName, specialization, licenseNumber, phoneNumber } =
      parsed.data

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 })
    }

    const existingLicense = await prisma.doctor.findUnique({ where: { licenseNumber } })
    if (existingLicense) {
      return NextResponse.json({ error: "License number already registered" }, { status: 409 })
    }

    const { hash } = await import("bcryptjs")
    const hashedPassword = await hash(password, 12)

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: "DOCTOR",
        doctor: { create: { firstName, lastName, specialization, licenseNumber, phoneNumber } },
      },
      select: {
        id: true,
        email: true,
        role: true,
        doctor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            specialization: true,
            licenseNumber: true,
            isVerified: true,
          },
        },
      },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    logger.error("POST /api/doctors", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

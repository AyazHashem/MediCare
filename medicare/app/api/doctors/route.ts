import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { NextResponse } from "next/server"
import { z } from "zod"

const createDoctorSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  specialization: z.string().min(1),
  licenseNumber: z.string().min(1),
  phoneNumber: z.string().optional(),
})

// GET /api/doctors — fetch all doctors
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const doctors = await prisma.doctor.findMany({
      include: {
        user: { select: { email: true } },
        patients: {
          include: {
            patient: {
              select: { firstName: true, lastName: true },
            },
          },
        },
      },
    })

    return NextResponse.json(doctors)
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST /api/doctors — register a new doctor
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = createDoctorSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues }, { status: 400 })
    }

    const {
      email,
      password,
      firstName,
      lastName,
      specialization,
      licenseNumber,
      phoneNumber,
    } = parsed.data

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 })
    }

    const existingLicense = await prisma.doctor.findUnique({
      where: { licenseNumber },
    })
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
        doctor: {
          create: {
            firstName,
            lastName,
            specialization,
            licenseNumber,
            phoneNumber,
          },
        },
      },
      include: { doctor: true },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
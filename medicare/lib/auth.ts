import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { authConfig } from "@/lib/auth.config"
import { prisma } from "@/lib/prisma"
import { compare } from "bcryptjs"
import { z } from "zod"

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsed = loginSchema.safeParse(credentials)
        if (!parsed.success) {
          return null
        }

        const { email, password } = parsed.data

        const user = await prisma.user.findUnique({
          where: { email },
          include: {
            doctor: { select: { id: true, firstName: true, lastName: true } },
            patient: { select: { id: true, firstName: true, lastName: true } },
          },
        })

        if (!user || !user.password) {
          return null
        }

        const isPasswordValid = await compare(password, user.password)
        if (!isPasswordValid) {
          return null
        }

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          doctorId: user.doctor?.id ?? null,
          patientId: user.patient?.id ?? null,
          name:
            user.role === "DOCTOR" && user.doctor
              ? `Dr. ${user.doctor.firstName} ${user.doctor.lastName}`
              : user.role === "PATIENT" && user.patient
              ? `${user.patient.firstName} ${user.patient.lastName}`
              : user.email,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string
        token.role = user.role as "ADMIN" | "DOCTOR" | "PATIENT"
        token.doctorId = user.doctorId ?? null
        token.patientId = user.patientId ?? null
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as "ADMIN" | "DOCTOR" | "PATIENT"
        session.user.doctorId = token.doctorId as string | null
        session.user.patientId = token.patientId as string | null
      }
      return session
    },
  },
})

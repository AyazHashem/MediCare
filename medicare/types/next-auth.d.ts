import { DefaultSession } from "next-auth"
import { JWT } from "next-auth/jwt"

export type Role = "ADMIN" | "DOCTOR" | "PATIENT"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: Role
      doctorId?: string | null
      patientId?: string | null
    } & DefaultSession["user"]
  }

  interface User {
    role: Role
    doctorId?: string | null
    patientId?: string | null
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: Role
    doctorId?: string | null
    patientId?: string | null
  }
}

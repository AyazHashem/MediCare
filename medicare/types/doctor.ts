import type { Doctor, DoctorPatient, Patient, User } from "@prisma/client"

export type DoctorWithUser = Doctor & {
  user: Pick<User, "email">
}

export type DoctorWithPatients = Doctor & {
  patients: (DoctorPatient & {
    patient: Pick<Patient, "firstName" | "lastName">
  })[]
}

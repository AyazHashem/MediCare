import type {
  Doctor,
  DoctorPatient,
  MedicalProfile,
  MedicalReport,
  Medication,
  Patient,
  Prescription,
  User,
} from "@prisma/client"

export type PatientWithUser = Patient & {
  user: Pick<User, "email">
}

export type PatientWithDoctors = Patient & {
  doctors: (DoctorPatient & {
    doctor: Pick<Doctor, "firstName" | "lastName" | "specialization">
  })[]
}

export type PatientFull = PatientWithUser &
  PatientWithDoctors & {
    medications: Medication[]
    reports: MedicalReport[]
    prescriptions: Prescription[]
    medicalProfile: MedicalProfile | null
  }

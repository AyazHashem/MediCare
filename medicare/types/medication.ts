import type { Doctor, Medication, Patient } from "@prisma/client"

export type MedicationWithDoctor = Medication & {
  doctor: Pick<Doctor, "firstName" | "lastName">
}

export type MedicationWithPatient = Medication & {
  patient: Pick<Patient, "firstName" | "lastName">
}

export type CalendarEntry = Record<string, MedicationWithPatient[]>

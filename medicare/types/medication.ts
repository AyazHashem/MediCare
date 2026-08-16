export type MedicationStatus = "ACTIVE" | "COMPLETED" | "CANCELLED"

export interface Medication {
  id: string
  patientId: string
  doctorId: string
  name: string
  dosage: string
  frequency: string
  instructions?: string | null
  startDate: string | Date
  endDate?: string | Date | null
  status: MedicationStatus
  fromScan: boolean
  createdAt?: string | Date
  updatedAt?: string | Date
  doctor?: {
    id?: string
    firstName: string
    lastName: string
    specialization?: string
  }
  patient?: {
    id: string
    firstName: string
    lastName: string
  }
}

export type MedicationWithDoctor = Medication
export type MedicationWithPatient = Medication

export type CalendarResponse = Record<string, Medication[]>

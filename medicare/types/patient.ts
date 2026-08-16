export type ReportType = "LAB" | "IMAGING" | "CONSULTATION" | "OTHER"

export interface MedicalReport {
  id: string
  patientId: string
  title: string
  type: ReportType
  fileUrl?: string | null
  notes?: string | null
  reportedAt: string | Date
  createdAt?: string | Date
  updatedAt?: string | Date
}

export interface MedicalProfile {
  id: string
  patientId: string
  bloodGroup?: string | null
  allergies: string[]
  chronicConditions: string[]
  hereditaryDiseases: string[]
  emergencyContact?: string | null
  emergencyPhone?: string | null
  createdAt?: string | Date
  updatedAt?: string | Date
}

export interface Prescription {
  id: string
  patientId: string
  doctorId: string
  fileUrl?: string | null
  rawText?: string | null
  notes?: string | null
  issuedAt: string | Date
  createdAt?: string | Date
  updatedAt?: string | Date
  doctor?: {
    id?: string
    firstName: string
    lastName: string
    specialization?: string
  }
}

export interface Patient {
  id: string
  userId: string
  firstName: string
  lastName: string
  dateOfBirth: string | Date
  phoneNumber?: string | null
  address?: string | null
  createdAt?: string | Date
  updatedAt?: string | Date
  user?: {
    email: string
  }
  medicalProfile?: MedicalProfile | null
  reports?: MedicalReport[]
  prescriptions?: Prescription[]
  doctors?: Array<{
    doctorId: string
    patientId: string
    assignedAt: string | Date
    doctor: {
      id?: string
      firstName: string
      lastName: string
      specialization: string
      licenseNumber?: string
      phoneNumber?: string | null
    }
  }>
}

export type PatientWithUser = Patient
export type PatientFull = Patient

import { Patient } from "./patient"

export interface Doctor {
  id: string
  userId: string
  firstName: string
  lastName: string
  specialization: string
  licenseNumber: string
  phoneNumber?: string | null
  createdAt?: string | Date
  updatedAt?: string | Date
  user?: {
    email: string
  }
  patients?: Array<{
    doctorId: string
    patientId: string
    assignedAt: string | Date
    patient: Patient
  }>
}

export type DoctorWithUser = Doctor
export type DoctorWithPatients = Doctor

export type EmergencyMedication = {
  name: string
  dosage: string
  frequency: string
  instructions: string | null
  prescribedBy: string
  specialty: string
  endDate: Date | null
}

export type EmergencyPayload = {
  name: string
  dateOfBirth: Date
  bloodGroup: string
  allergies: string[]
  chronicConditions: string[]
  hereditaryDiseases: string[]
  emergencyContact: string | null
  emergencyPhone: string | null
  activeMedications: EmergencyMedication[]
}

export type QRResponse = {
  qrCode: string        // base64 PNG data URL
  emergencyUrl: string
  patientName: string
}
export interface ParsedPrescription {
  drugName: string
  dosage: string
  frequency: string
  durationDays: number | null
  startDate: Date
  endDate: Date | null
  rawText: string
}

export interface ScanResult {
  success: boolean
  parsed: ParsedPrescription
}

export interface ScanConfirmPayload {
  patientId: string
  doctorId: string
  parsedData: {
    drugName: string
    dosage: string
    frequency: string
    startDate: string
    endDate: string | null
    rawText: string
  }
}

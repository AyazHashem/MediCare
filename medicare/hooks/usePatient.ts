import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Patient, MedicalProfile, MedicalReport, Prescription, QRResponse } from "@/types"

export { usePatientMedications, useMedications, useUpdateMedication, useCancelMedication, usePrescribeMedication } from "./useMedications"

// Fetch single patient detail
export function usePatient(patientId?: string | null) {
  return useQuery<Patient>({
    queryKey: ["patient", patientId],
    queryFn: async () => {
      if (!patientId) throw new Error("No patient ID provided")
      const res = await fetch(`/api/patients/${patientId}`)
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch patient")
      }
      return res.json()
    },
    enabled: !!patientId,
  })
}

// Fetch patient QR Code
export function usePatientQR(patientId?: string | null) {
  return useQuery<QRResponse>({
    queryKey: ["patient-qr", patientId],
    queryFn: async () => {
      if (!patientId) throw new Error("No patient ID provided")
      const res = await fetch(`/api/patients/${patientId}/qr`)
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch QR code")
      }
      return res.json()
    },
    enabled: !!patientId,
  })
}

// Fetch patient medical profile
export function useMedicalProfile(patientId?: string | null) {
  return useQuery<MedicalProfile>({
    queryKey: ["medical-profile", patientId],
    queryFn: async () => {
      if (!patientId) throw new Error("No patient ID provided")
      const res = await fetch(`/api/patients/medical-profile?id=${patientId}`)
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch medical profile")
      }
      return res.json()
    },
    enabled: !!patientId,
  })
}

// Update patient basic info
export function useUpdatePatient(patientId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<Patient>) => {
      const res = await fetch(`/api/patients/${patientId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to update patient")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patient", patientId] })
      queryClient.invalidateQueries({ queryKey: ["patients"] })
    },
  })
}

// Update or Create Medical Profile
export function useUpdateMedicalProfile(patientId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: Partial<MedicalProfile>) => {
      const res = await fetch(`/api/patients/medical-profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, patientId }),
      })
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to update medical profile")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patient", patientId] })
      queryClient.invalidateQueries({ queryKey: ["medical-profile", patientId] })
      queryClient.invalidateQueries({ queryKey: ["patient-qr", patientId] })
    },
  })
}

// Fetch patient reports
export function usePatientReports(patientId?: string | null) {
  return useQuery<MedicalReport[]>({
    queryKey: ["patient-reports", patientId],
    queryFn: async () => {
      if (!patientId) throw new Error("No patient ID provided")
      const res = await fetch(`/api/patients/${patientId}/reports`)
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch reports")
      }
      return res.json()
    },
    enabled: !!patientId,
  })
}

// Add report to patient
export function useAddPatientReport(patientId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: {
      title: string
      type: string
      fileUrl?: string
      notes?: string
      reportedAt: string
    }) => {
      const res = await fetch(`/api/patients/${patientId}/reports`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to add report")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patient-reports", patientId] })
      queryClient.invalidateQueries({ queryKey: ["patient", patientId] })
    },
  })
}

// Fetch patient prescriptions
export function usePatientPrescriptions(patientId?: string | null) {
  return useQuery<Prescription[]>({
    queryKey: ["patient-prescriptions", patientId],
    queryFn: async () => {
      if (!patientId) throw new Error("No patient ID provided")
      const res = await fetch(`/api/patients/${patientId}/prescriptions`)
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch prescriptions")
      }
      return res.json()
    },
    enabled: !!patientId,
  })
}

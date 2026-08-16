import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Medication } from "@/types"

// Fetch medications for a specific patient
export function usePatientMedications(patientId?: string | null) {
  return useQuery<Medication[]>({
    queryKey: ["medications", patientId],
    queryFn: async () => {
      if (!patientId) return []
      const res = await fetch(`/api/patients/${patientId}/medications`)
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch medications")
      }
      return res.json()
    },
    enabled: !!patientId,
  })
}

// Fetch all medications for current logged in user (role-filtered)
export function useMedications() {
  return useQuery<Medication[]>({
    queryKey: ["medications", "all"],
    queryFn: async () => {
      const res = await fetch(`/api/medications`)
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch medications")
      }
      return res.json()
    },
  })
}

// Update medication (Doctor only)
export function useUpdateMedication(patientId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string
      data: Partial<Medication>
    }) => {
      const res = await fetch(`/api/medications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to update medication")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medications"] })
      if (patientId) {
        queryClient.invalidateQueries({ queryKey: ["medications", patientId] })
        queryClient.invalidateQueries({ queryKey: ["patient", patientId] })
      }
      queryClient.invalidateQueries({ queryKey: ["calendar"] })
    },
  })
}

// Soft-cancel medication (Doctor only)
export function useCancelMedication(patientId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/medications/${id}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to cancel medication")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medications"] })
      if (patientId) {
        queryClient.invalidateQueries({ queryKey: ["medications", patientId] })
        queryClient.invalidateQueries({ queryKey: ["patient", patientId] })
      }
      queryClient.invalidateQueries({ queryKey: ["calendar"] })
    },
  })
}

// Prescribe new medication (Doctor only)
export function usePrescribeMedication(patientId?: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: {
      patientId: string
      doctorId: string
      name: string
      dosage: string
      frequency: string
      instructions?: string
      startDate: string
      endDate?: string | null
    }) => {
      const res = await fetch(`/api/medications`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to prescribe medication")
      }
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medications"] })
      if (patientId) {
        queryClient.invalidateQueries({ queryKey: ["medications", patientId] })
        queryClient.invalidateQueries({ queryKey: ["patient", patientId] })
      }
      queryClient.invalidateQueries({ queryKey: ["calendar"] })
    },
  })
}

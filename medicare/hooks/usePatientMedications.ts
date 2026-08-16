"use client"

import { useQuery } from "@tanstack/react-query"
import type { MedicationWithDoctor } from "@/types"

export function usePatientMedications(patientId: string | undefined) {
  return useQuery<MedicationWithDoctor[]>({
    queryKey: ["patient-medications", patientId],
    queryFn: async () => {
      const res = await fetch(`/api/patients/${patientId}/medications`)
      if (!res.ok) throw new Error("Failed to load medications")
      return res.json()
    },
    enabled: Boolean(patientId),
  })
}

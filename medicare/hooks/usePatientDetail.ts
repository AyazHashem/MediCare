"use client"

import { useQuery } from "@tanstack/react-query"
import type { PatientDashboardData } from "@/hooks/usePatient"

// Like usePatient, but for viewing any patient by id (self or, for a
// doctor, an assigned patient) rather than always the caller's own
// profileId. Same GET /api/patients/[id] endpoint and response shape.
export function usePatientDetail(patientId: string | undefined) {
  return useQuery<PatientDashboardData>({
    queryKey: ["patient", patientId],
    queryFn: async () => {
      const res = await fetch(`/api/patients/${patientId}`)
      if (!res.ok) throw new Error("Failed to load patient")
      return res.json()
    },
    enabled: Boolean(patientId),
  })
}

"use client"

import { useQuery } from "@tanstack/react-query"
import type { MedicalReport } from "@prisma/client"

export function useReports(patientId: string | undefined) {
  return useQuery<MedicalReport[]>({
    queryKey: ["reports", patientId],
    queryFn: async () => {
      const res = await fetch(`/api/patients/${patientId}/reports`)
      if (!res.ok) throw new Error("Failed to load reports")
      return res.json()
    },
    enabled: Boolean(patientId),
  })
}

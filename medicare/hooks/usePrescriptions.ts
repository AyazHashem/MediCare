"use client"

import { useQuery } from "@tanstack/react-query"
import type { Doctor, Prescription } from "@prisma/client"

export type PrescriptionWithDoctor = Prescription & {
  doctor: Pick<Doctor, "firstName" | "lastName" | "specialization">
}

export function usePrescriptions(patientId: string | undefined) {
  return useQuery<PrescriptionWithDoctor[]>({
    queryKey: ["prescriptions", patientId],
    queryFn: async () => {
      const res = await fetch(`/api/patients/${patientId}/prescriptions`)
      if (!res.ok) throw new Error("Failed to load prescriptions")
      return res.json()
    },
    enabled: Boolean(patientId),
  })
}

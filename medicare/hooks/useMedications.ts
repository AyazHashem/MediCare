"use client"

import { useQuery } from "@tanstack/react-query"
import type { MedicationWithDoctor } from "@/types"

export function useMedications() {
  return useQuery<MedicationWithDoctor[]>({
    queryKey: ["medications"],
    queryFn: async () => {
      const res = await fetch("/api/medications")
      if (!res.ok) throw new Error("Failed to load medications")
      return res.json()
    },
  })
}

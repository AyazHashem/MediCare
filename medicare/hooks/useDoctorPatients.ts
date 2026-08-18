"use client"

import { useQuery } from "@tanstack/react-query"
import type { PatientWithUser } from "@/types"

export class DoctorPatientsError extends Error {
  constructor(public status: number) {
    super("Failed to load patients")
  }
}

export function useDoctorPatients() {
  return useQuery<PatientWithUser[]>({
    queryKey: ["doctor-patients"],
    queryFn: async () => {
      const res = await fetch("/api/patients")
      if (!res.ok) throw new DoctorPatientsError(res.status)
      return res.json()
    },
    retry: false,
  })
}

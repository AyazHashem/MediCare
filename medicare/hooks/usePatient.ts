"use client"

import { useQuery } from "@tanstack/react-query"
import { useSession } from "next-auth/react"
import type { PatientWithDoctors, PatientWithUser } from "@/types"
import type { Medication, MedicalReport, Prescription } from "@prisma/client"

export type PatientDashboardData = PatientWithUser &
  PatientWithDoctors & {
    medications: Medication[]
    reports: MedicalReport[]
    prescriptions: Prescription[]
  }

export function usePatient() {
  const { data: session } = useSession()
  const patientId = session?.user.profileId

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

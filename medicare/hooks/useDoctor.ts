import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Doctor, Patient } from "@/types"

// Fetch list of all patients assigned/available to doctor
export function useDoctorPatients() {
  return useQuery<Patient[]>({
    queryKey: ["doctor-patients"],
    queryFn: async () => {
      const res = await fetch("/api/patients")
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch patients")
      }
      return res.json()
    },
  })
}

// Fetch all doctors in the system
export function useDoctors() {
  return useQuery<Doctor[]>({
    queryKey: ["doctors"],
    queryFn: async () => {
      const res = await fetch("/api/doctors")
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch doctors")
      }
      return res.json()
    },
  })
}

// Fetch single doctor detail
export function useDoctor(doctorId?: string | null) {
  return useQuery<Doctor>({
    queryKey: ["doctor", doctorId],
    queryFn: async () => {
      if (!doctorId) throw new Error("No doctor ID provided")
      const res = await fetch(`/api/doctors/${doctorId}`)
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch doctor")
      }
      return res.json()
    },
    enabled: !!doctorId,
  })
}

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ScanResult, ScanConfirmPayload } from "@/types"

export function useScanPrescription() {
  return useMutation<ScanResult, Error, File>({
    mutationFn: async (file: File) => {
      const formData = new FormData()
      formData.append("image", file)

      const res = await fetch("/api/scanner", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to scan prescription image")
      }

      return res.json()
    },
  })
}

export function useConfirmPrescription() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: ScanConfirmPayload) => {
      const res = await fetch("/api/scanner", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to save prescription medication")
      }

      return res.json()
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["medications"] })
      queryClient.invalidateQueries({ queryKey: ["medications", variables.patientId] })
      queryClient.invalidateQueries({ queryKey: ["patient", variables.patientId] })
      queryClient.invalidateQueries({ queryKey: ["calendar"] })
    },
  })
}

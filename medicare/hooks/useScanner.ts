"use client"

import { useState } from "react"
import type { ParsedPrescription, ScanResult } from "@/types"

export type ScannerPhase = "idle" | "scanning" | "preview" | "saving" | "saved"

export function useScanner() {
  const [phase, setPhase] = useState<ScannerPhase>("idle")
  const [parsed, setParsed] = useState<ParsedPrescription | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function scan(file: File) {
    setPhase("scanning")
    setError(null)
    try {
      const formData = new FormData()
      formData.append("image", file)
      const res = await fetch("/api/scanner", { method: "POST", body: formData })
      const data = await res.json()
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Couldn't read the prescription")
        setPhase("idle")
        return
      }
      const result = data as ScanResult
      setParsed(result.parsed)
      setPhase("preview")
    } catch {
      setError("Couldn't read the prescription — please try again")
      setPhase("idle")
    }
  }

  async function confirm(patientId: string, parsedData: ParsedPrescription) {
    setPhase("saving")
    setError(null)
    try {
      const res = await fetch("/api/scanner", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientId,
          parsedData: {
            drugName: parsedData.drugName,
            dosage: parsedData.dosage,
            frequency: parsedData.frequency,
            startDate: new Date(parsedData.startDate).toISOString().slice(0, 10),
            endDate: parsedData.endDate ? new Date(parsedData.endDate).toISOString().slice(0, 10) : null,
            rawText: parsedData.rawText,
          },
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Couldn't save this prescription")
        setPhase("preview")
        return false
      }
      setPhase("saved")
      return true
    } catch {
      setError("Couldn't save this prescription — please try again")
      setPhase("preview")
      return false
    }
  }

  function reset() {
    setPhase("idle")
    setParsed(null)
    setError(null)
  }

  return { phase, parsed, error, scan, confirm, reset }
}

"use client"

import Alert from "@mui/material/Alert"
import Button from "@mui/material/Button"
import MenuItem from "@mui/material/MenuItem"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import { useState } from "react"
import type { PatientWithUser } from "@/types"
import type { ParsedPrescription } from "@/types"

export interface ScannerConfirmValues {
  patientId: string
  drugName: string
  dosage: string
  frequency: string
  startDate: string
}

export function validateScannerConfirm(
  values: ScannerConfirmValues,
): Partial<Record<keyof ScannerConfirmValues, string>> {
  const errors: Partial<Record<keyof ScannerConfirmValues, string>> = {}
  if (!values.patientId) errors.patientId = "Select a patient"
  if (!values.drugName.trim()) errors.drugName = "Drug name is required"
  if (!values.dosage.trim()) errors.dosage = "Dosage is required"
  if (!values.frequency.trim()) errors.frequency = "Frequency is required"
  if (!values.startDate) errors.startDate = "Start date is required"
  return errors
}

interface ScannerConfirmProps {
  parsed: ParsedPrescription
  patients: PatientWithUser[]
  isSaving: boolean
  error: string | null
  onSave: (patientId: string, data: ParsedPrescription) => void
  onCancel: () => void
}

export function ScannerConfirm({ parsed, patients, isSaving, error, onSave, onCancel }: ScannerConfirmProps) {
  const [patientId, setPatientId] = useState("")
  const [drugName, setDrugName] = useState(parsed.drugName)
  const [dosage, setDosage] = useState(parsed.dosage)
  const [frequency, setFrequency] = useState(parsed.frequency)
  const [startDate, setStartDate] = useState(
    new Date(parsed.startDate).toISOString().slice(0, 10),
  )
  const [endDate, setEndDate] = useState(
    parsed.endDate ? new Date(parsed.endDate).toISOString().slice(0, 10) : "",
  )
  const [errors, setErrors] = useState<ReturnType<typeof validateScannerConfirm>>({})

  function handleSave() {
    const validationErrors = validateScannerConfirm({ patientId, drugName, dosage, frequency, startDate })
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    onSave(patientId, {
      drugName,
      dosage,
      frequency,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      rawText: parsed.rawText,
      durationDays: parsed.durationDays,
    })
  }

  return (
    <Stack spacing={2}>
      {error && <Alert severity="error">{error}</Alert>}

      <TextField
        select
        label="Patient"
        value={patientId}
        onChange={(e) => setPatientId(e.target.value)}
        error={Boolean(errors.patientId)}
        helperText={errors.patientId}
        fullWidth
      >
        {patients.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.firstName} {p.lastName}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        label="Drug name"
        value={drugName}
        onChange={(e) => setDrugName(e.target.value)}
        error={Boolean(errors.drugName)}
        helperText={errors.drugName}
        fullWidth
      />
      <TextField
        label="Dosage"
        value={dosage}
        onChange={(e) => setDosage(e.target.value)}
        error={Boolean(errors.dosage)}
        helperText={errors.dosage}
        fullWidth
      />
      <TextField
        label="Frequency"
        value={frequency}
        onChange={(e) => setFrequency(e.target.value)}
        error={Boolean(errors.frequency)}
        helperText={errors.frequency}
        fullWidth
      />
      <Stack direction="row" spacing={2}>
        <TextField
          label="Start date"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          error={Boolean(errors.startDate)}
          helperText={errors.startDate}
          slotProps={{ inputLabel: { shrink: true } }}
          fullWidth
        />
        <TextField
          label="End date (optional)"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
          fullWidth
        />
      </Stack>

      <Stack direction="row" spacing={2}>
        <Button onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSave} disabled={isSaving} fullWidth>
          {isSaving ? "Saving…" : "Save prescription"}
        </Button>
      </Stack>
    </Stack>
  )
}

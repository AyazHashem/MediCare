"use client"

import Alert from "@mui/material/Alert"
import Button from "@mui/material/Button"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import MenuItem from "@mui/material/MenuItem"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import { useState } from "react"
import type { MedicationWithDoctor } from "@/types"

export interface MedicationFormValues {
  name: string
  dosage: string
  frequency: string
  startDate: string
  endDate: string
}

export function validateMedicationForm(
  values: MedicationFormValues,
): Partial<Record<keyof MedicationFormValues, string>> {
  const errors: Partial<Record<keyof MedicationFormValues, string>> = {}

  if (!values.name.trim()) errors.name = "Drug name is required"
  if (!values.dosage.trim()) errors.dosage = "Dosage is required"
  if (!values.frequency.trim()) errors.frequency = "Frequency is required"
  if (!values.startDate) errors.startDate = "Start date is required"

  if (values.startDate && values.endDate && values.endDate < values.startDate) {
    errors.endDate = "End date can't be before the start date"
  }

  return errors
}

const EMPTY_FORM: MedicationFormValues = {
  name: "",
  dosage: "",
  frequency: "",
  startDate: "",
  endDate: "",
}

function toFormValues(medication: MedicationWithDoctor): MedicationFormValues {
  return {
    name: medication.name,
    dosage: medication.dosage,
    frequency: medication.frequency,
    startDate: new Date(medication.startDate).toISOString().slice(0, 10),
    endDate: medication.endDate ? new Date(medication.endDate).toISOString().slice(0, 10) : "",
  }
}

interface MedicationFormProps {
  open: boolean
  patientId: string
  /** When provided, the form edits this existing medication (PATCH) instead
   * of prescribing a new one (POST). */
  medication?: MedicationWithDoctor
  onClose: () => void
  onSaved: () => void
}

export function MedicationForm({ open, patientId, medication, onClose, onSaved }: MedicationFormProps) {
  const isEditing = Boolean(medication)
  const [values, setValues] = useState<MedicationFormValues>(
    medication ? toFormValues(medication) : EMPTY_FORM,
  )
  const [status, setStatus] = useState(medication?.status ?? "ACTIVE")
  const [errors, setErrors] = useState<ReturnType<typeof validateMedicationForm>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function field(key: keyof MedicationFormValues) {
    return {
      value: values[key],
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setValues((v) => ({ ...v, [key]: e.target.value })),
    }
  }

  async function handleSubmit() {
    const validationErrors = validateMedicationForm(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setServerError(null)
    setIsSubmitting(true)
    try {
      const res = await fetch(isEditing ? `/api/medications/${medication!.id}` : "/api/medications", {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isEditing
            ? {
                name: values.name,
                dosage: values.dosage,
                frequency: values.frequency,
                endDate: values.endDate || undefined,
                status,
              }
            : {
                patientId,
                name: values.name,
                dosage: values.dosage,
                frequency: values.frequency,
                startDate: values.startDate,
                endDate: values.endDate || null,
              },
        ),
      })
      const data = await res.json()
      if (!res.ok) {
        setServerError(
          typeof data.error === "string" ? data.error : "Failed to save this medication",
        )
        return
      }
      setValues(EMPTY_FORM)
      onSaved()
    } catch {
      setServerError("Failed to save this medication — please try again")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{isEditing ? "Edit medication" : "Prescribe medication"}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {serverError && <Alert severity="error">{serverError}</Alert>}
          <TextField
            label="Drug name"
            {...field("name")}
            error={Boolean(errors.name)}
            helperText={errors.name}
            fullWidth
          />
          <TextField
            label="Dosage"
            placeholder="e.g. 500mg"
            {...field("dosage")}
            error={Boolean(errors.dosage)}
            helperText={errors.dosage}
            fullWidth
          />
          <TextField
            label="Frequency"
            placeholder="e.g. twice daily"
            {...field("frequency")}
            error={Boolean(errors.frequency)}
            helperText={errors.frequency}
            fullWidth
          />
          <Stack direction="row" spacing={2}>
            <TextField
              label="Start date"
              type="date"
              {...field("startDate")}
              error={Boolean(errors.startDate)}
              helperText={errors.startDate}
              disabled={isEditing}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <TextField
              label="End date (optional)"
              type="date"
              {...field("endDate")}
              error={Boolean(errors.endDate)}
              helperText={errors.endDate}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
          </Stack>
          {isEditing && (
            <TextField
              select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              fullWidth
            >
              <MenuItem value="ACTIVE">Active</MenuItem>
              <MenuItem value="COMPLETED">Completed</MenuItem>
              <MenuItem value="CANCELLED">Cancelled</MenuItem>
            </TextField>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Prescribe"}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

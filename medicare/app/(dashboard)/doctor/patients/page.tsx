"use client"

import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import CircularProgress from "@mui/material/CircularProgress"
import Typography from "@mui/material/Typography"
import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { MedicationForm } from "@/components/doctor/MedicationForm"
import { PatientList } from "@/components/doctor/PatientList"
import { DoctorPatientsError, useDoctorPatients } from "@/hooks/useDoctorPatients"

export default function DoctorPatientsPage() {
  const { data: patients, isLoading, error } = useDoctorPatients()
  const [prescribeFor, setPrescribeFor] = useState<string | null>(null)
  const queryClient = useQueryClient()

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error instanceof DoctorPatientsError && error.status === 403) {
    return (
      <Alert severity="warning">
        Your account is pending verification. An administrator needs to approve your account
        before you can view assigned patients.
      </Alert>
    )
  }

  if (error) {
    return <Alert severity="error">Couldn&rsquo;t load your patients. Please try again.</Alert>
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Your patients
      </Typography>

      <PatientList patients={patients ?? []} onPrescribe={setPrescribeFor} />

      {prescribeFor && (
        <MedicationForm
          open
          patientId={prescribeFor}
          onClose={() => setPrescribeFor(null)}
          onSaved={() => {
            setPrescribeFor(null)
            queryClient.invalidateQueries({ queryKey: ["medications"] })
          }}
        />
      )}
    </Box>
  )
}

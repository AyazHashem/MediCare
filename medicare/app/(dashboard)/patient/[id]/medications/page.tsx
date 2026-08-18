"use client"

import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import CircularProgress from "@mui/material/CircularProgress"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import { useSession } from "next-auth/react"
import { useParams } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { MedicationForm } from "@/components/doctor/MedicationForm"
import { MedicationList } from "@/components/patient/MedicationList"
import { usePatientMedications } from "@/hooks/usePatientMedications"
import type { MedicationWithDoctor } from "@/types"

export default function PatientMedicationsPage() {
  const params = useParams<{ id: string }>()
  const { data: session } = useSession()
  const { data: medications, isLoading, error } = usePatientMedications(params.id)
  const [editing, setEditing] = useState<MedicationWithDoctor | null>(null)
  const queryClient = useQueryClient()

  const isDoctor = session?.user.role === "DOCTOR"

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Medications
      </Typography>

      <Paper variant="outlined" sx={{ p: 3 }}>
        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">Couldn&rsquo;t load medications for this patient.</Alert>
        ) : (
          <MedicationList
            medications={medications ?? []}
            onEdit={isDoctor ? setEditing : undefined}
          />
        )}
      </Paper>

      {editing && (
        <MedicationForm
          open
          patientId={params.id}
          medication={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            queryClient.invalidateQueries({ queryKey: ["patient-medications", params.id] })
          }}
        />
      )}
    </Box>
  )
}

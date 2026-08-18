"use client"

import MedicationIcon from "@mui/icons-material/Medication"
import Alert from "@mui/material/Alert"
import Avatar from "@mui/material/Avatar"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import CircularProgress from "@mui/material/CircularProgress"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Tab from "@mui/material/Tab"
import Tabs from "@mui/material/Tabs"
import Typography from "@mui/material/Typography"
import { useQueryClient } from "@tanstack/react-query"
import { useParams } from "next/navigation"
import { useState } from "react"
import { MedicationForm } from "@/components/doctor/MedicationForm"
import { MedicationList } from "@/components/patient/MedicationList"
import { PrescriptionList } from "@/components/patient/PrescriptionList"
import { ReportViewer } from "@/components/patient/ReportViewer"
import { usePatientDetail } from "@/hooks/usePatientDetail"
import { usePatientMedications } from "@/hooks/usePatientMedications"
import { usePrescriptions } from "@/hooks/usePrescriptions"
import { useReports } from "@/hooks/useReports"
import type { MedicationWithDoctor } from "@/types"

type DetailTab = "medications" | "reports" | "prescriptions"

export default function DoctorPatientDetailPage() {
  const params = useParams<{ id: string }>()
  const { data: patient, isLoading, error } = usePatientDetail(params.id)
  const { data: medications } = usePatientMedications(params.id)
  const { data: reports } = useReports(params.id)
  const { data: prescriptions } = usePrescriptions(params.id)
  const [tab, setTab] = useState<DetailTab>("medications")
  const [prescribeOpen, setPrescribeOpen] = useState(false)
  const [editing, setEditing] = useState<MedicationWithDoctor | null>(null)
  const queryClient = useQueryClient()

  function refreshMedications() {
    queryClient.invalidateQueries({ queryKey: ["patient-medications", params.id] })
  }

  if (isLoading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !patient) {
    return (
      <Alert severity="error">
        This patient wasn&rsquo;t found, or you&rsquo;re not assigned to their care.
      </Alert>
    )
  }

  return (
    <Box>
      <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 3 }}>
        <Avatar sx={{ bgcolor: "primary.main", width: 56, height: 56 }}>
          {patient.firstName[0]}
          {patient.lastName[0]}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            {patient.firstName} {patient.lastName}
          </Typography>
          <Typography color="text.secondary">{patient.user.email}</Typography>
        </Box>
        <Button variant="contained" startIcon={<MedicationIcon />} onClick={() => setPrescribeOpen(true)}>
          Prescribe
        </Button>
      </Stack>

      <Paper variant="outlined">
        <Tabs value={tab} onChange={(_e, v: DetailTab) => setTab(v)} sx={{ px: 2 }}>
          <Tab label="Medications" value="medications" />
          <Tab label="Reports" value="reports" />
          <Tab label="Prescriptions" value="prescriptions" />
        </Tabs>
        <Box sx={{ p: 3 }}>
          {tab === "medications" && (
            <MedicationList medications={medications ?? []} onEdit={setEditing} />
          )}
          {tab === "reports" && <ReportViewer reports={reports ?? []} />}
          {tab === "prescriptions" && <PrescriptionList prescriptions={prescriptions ?? []} />}
        </Box>
      </Paper>

      {prescribeOpen && (
        <MedicationForm
          open
          patientId={params.id}
          onClose={() => setPrescribeOpen(false)}
          onSaved={() => {
            setPrescribeOpen(false)
            refreshMedications()
          }}
        />
      )}

      {editing && (
        <MedicationForm
          open
          patientId={params.id}
          medication={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            refreshMedications()
          }}
        />
      )}
    </Box>
  )
}

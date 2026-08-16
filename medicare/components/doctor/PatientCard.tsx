"use client"

import MedicationIcon from "@mui/icons-material/Medication"
import Avatar from "@mui/material/Avatar"
import Button from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import type { PatientWithUser } from "@/types"

interface PatientCardProps {
  patient: PatientWithUser
  onPrescribe?: (patientId: string) => void
}

export function PatientCard({ patient, onPrescribe }: PatientCardProps) {
  const initials = `${patient.firstName[0] ?? ""}${patient.lastName[0] ?? ""}`.toUpperCase()

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
        <Avatar sx={{ bgcolor: "primary.main" }}>{initials}</Avatar>
        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            component={Link}
            href={`/patient/${patient.id}`}
            variant="subtitle1"
            sx={{ fontWeight: 700, textDecoration: "none", color: "text.primary" }}
          >
            {patient.firstName} {patient.lastName}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {patient.user.email}
          </Typography>
        </Stack>
        {onPrescribe && (
          <Button
            size="small"
            startIcon={<MedicationIcon />}
            onClick={() => onPrescribe(patient.id)}
          >
            Prescribe
          </Button>
        )}
      </Stack>
    </Paper>
  )
}

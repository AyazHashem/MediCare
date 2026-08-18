"use client"

import SearchIcon from "@mui/icons-material/Search"
import InputAdornment from "@mui/material/InputAdornment"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import { useState } from "react"
import type { PatientWithUser } from "@/types"
import { PatientCard } from "./PatientCard"

export function filterPatients(patients: PatientWithUser[], query: string): PatientWithUser[] {
  const q = query.trim().toLowerCase()
  if (!q) return patients

  return patients.filter((p) =>
    `${p.firstName} ${p.lastName} ${p.user.email}`.toLowerCase().includes(q),
  )
}

interface PatientListProps {
  patients: PatientWithUser[]
  onPrescribe?: (patientId: string) => void
}

export function PatientList({ patients, onPrescribe }: PatientListProps) {
  const [query, setQuery] = useState("")
  const filtered = filterPatients(patients, query)

  return (
    <Stack spacing={2}>
      <TextField
        placeholder="Search patients by name or email"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        size="small"
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />

      {filtered.length === 0 ? (
        <Typography color="text.secondary">
          {patients.length === 0 ? "No patients assigned yet." : "No patients match your search."}
        </Typography>
      ) : (
        <Stack spacing={1.5}>
          {filtered.map((patient) => (
            <PatientCard key={patient.id} patient={patient} onPrescribe={onPrescribe} />
          ))}
        </Stack>
      )}
    </Stack>
  )
}

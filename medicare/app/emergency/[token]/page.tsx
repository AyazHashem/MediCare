"use client"

import Box from "@mui/material/Box"
import Chip from "@mui/material/Chip"
import CircularProgress from "@mui/material/CircularProgress"
import Divider from "@mui/material/Divider"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"
import type { EmergencyPayload } from "@/types"

export default function EmergencyPage() {
  const params = useParams<{ token: string }>()
  const [data, setData] = useState<EmergencyPayload | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    fetch(`/api/emergency/${params.token}`)
      .then((res) => {
        if (!res.ok) {
          setNotFound(true)
          return null
        }
        return res.json()
      })
      .then((payload) => payload && setData(payload))
  }, [params.token])

  if (notFound) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8, bgcolor: "#F4F7F5", minHeight: "100vh" }}>
        <Typography color="text.secondary">This emergency link is invalid or has expired.</Typography>
      </Box>
    )
  }

  if (!data) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8, bgcolor: "#F4F7F5", minHeight: "100vh" }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box sx={{ bgcolor: "#F4F7F5", minHeight: "100vh", py: { xs: 3, sm: 6 }, px: 2 }}>
      <Paper sx={{ maxWidth: 560, mx: "auto", p: 4 }} elevation={0} variant="outlined">
        <Typography variant="overline" color="error.main" sx={{ fontWeight: 700 }}>
          Emergency medical information
        </Typography>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
          {data.name}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Born {new Date(data.dateOfBirth).toLocaleDateString()}
        </Typography>

        <Stack direction="row" spacing={4} sx={{ mb: 3 }}>
          <Box>
            <Typography variant="caption" color="text.secondary">
              Blood group
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              {data.bloodGroup}
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
          Allergies
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1, mb: 3 }}>
          {data.allergies.length ? (
            data.allergies.map((a) => <Chip key={a} label={a} color="error" size="small" />)
          ) : (
            <Typography color="text.secondary">None on file</Typography>
          )}
        </Stack>

        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
          Chronic conditions
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1, mb: 3 }}>
          {data.chronicConditions.length ? (
            data.chronicConditions.map((c) => <Chip key={c} label={c} size="small" />)
          ) : (
            <Typography color="text.secondary">None on file</Typography>
          )}
        </Stack>

        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
          Active medications
        </Typography>
        {data.activeMedications.length ? (
          <Stack spacing={1} sx={{ mb: 3 }}>
            {data.activeMedications.map((med, i) => (
              <Box key={i}>
                <Typography variant="body2">
                  <strong>{med.name}</strong> — {med.dosage}, {med.frequency}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Prescribed by {med.prescribedBy} ({med.specialty})
                </Typography>
              </Box>
            ))}
          </Stack>
        ) : (
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            None on file
          </Typography>
        )}

        <Divider sx={{ mb: 3 }} />

        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
          Emergency contact
        </Typography>
        <Typography variant="body2">
          {data.emergencyContact
            ? `${data.emergencyContact} — ${data.emergencyPhone ?? "no phone on file"}`
            : "Not on file"}
        </Typography>
      </Paper>
    </Box>
  )
}

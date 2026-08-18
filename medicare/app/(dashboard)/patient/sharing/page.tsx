"use client"

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlineOutlined"
import QrCode2Icon from "@mui/icons-material/QrCode2"
import Alert from "@mui/material/Alert"
import Avatar from "@mui/material/Avatar"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import CircularProgress from "@mui/material/CircularProgress"
import IconButton from "@mui/material/IconButton"
import List from "@mui/material/List"
import ListItem from "@mui/material/ListItem"
import ListItemAvatar from "@mui/material/ListItemAvatar"
import ListItemText from "@mui/material/ListItemText"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import { useSession } from "next-auth/react"
import { useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { QRModal } from "@/components/shared/QRModal"
import { usePatient } from "@/hooks/usePatient"

export default function CaregiverSharingPage() {
  const { data: session } = useSession()
  const { data: patient, isLoading } = usePatient()
  const patientId = session?.user.profileId
  const queryClient = useQueryClient()

  const [licenseNumber, setLicenseNumber] = useState("")
  const [addError, setAddError] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)

  async function handleAdd() {
    if (!licenseNumber.trim() || !patientId) return
    setAddError(null)
    setIsAdding(true)
    try {
      const res = await fetch(`/api/patients/${patientId}/doctors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenseNumber: licenseNumber.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setAddError(typeof data.error === "string" ? data.error : "Couldn't add this doctor")
        return
      }
      setLicenseNumber("")
      queryClient.invalidateQueries({ queryKey: ["patient", patientId] })
    } catch {
      setAddError("Couldn't add this doctor — please try again")
    } finally {
      setIsAdding(false)
    }
  }

  async function handleRevoke(doctorId: string) {
    if (!patientId) return
    await fetch(`/api/patients/${patientId}/doctors/${doctorId}`, { method: "DELETE" })
    queryClient.invalidateQueries({ queryKey: ["patient", patientId] })
  }

  if (isLoading || !patientId) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  const doctors = patient?.doctors ?? []

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Caregiver sharing
      </Typography>

      <Stack spacing={3} sx={{ maxWidth: 560 }}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
            Your care team
          </Typography>
          {doctors.length === 0 ? (
            <Typography color="text.secondary">No doctors on your care team yet.</Typography>
          ) : (
            <List disablePadding>
              {doctors.map((link) => (
                <ListItem
                  key={link.doctorId}
                  disableGutters
                  secondaryAction={
                    <IconButton
                      edge="end"
                      aria-label="Revoke access"
                      onClick={() => handleRevoke(link.doctorId)}
                    >
                      <DeleteOutlineIcon />
                    </IconButton>
                  }
                >
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: "primary.main" }}>
                      {link.doctor.firstName[0]}
                      {link.doctor.lastName[0]}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={`Dr. ${link.doctor.firstName} ${link.doctor.lastName}`}
                    secondary={`${link.doctor.specialization} · Added ${new Date(link.assignedAt).toLocaleDateString()}`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Paper>

        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
            Add a doctor
          </Typography>
          {addError && <Alert severity="error" sx={{ mb: 2 }}>{addError}</Alert>}
          <Stack direction="row" spacing={2}>
            <TextField
              label="Doctor's license number"
              value={licenseNumber}
              onChange={(e) => setLicenseNumber(e.target.value)}
              size="small"
              fullWidth
            />
            <Button variant="contained" onClick={handleAdd} disabled={isAdding}>
              Add
            </Button>
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
            Emergency QR access
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Share your emergency profile QR code with a caregiver or responder.
          </Typography>
          <Button variant="outlined" startIcon={<QrCode2Icon />} onClick={() => setQrOpen(true)}>
            Show QR code
          </Button>
        </Paper>
      </Stack>

      <QRModal patientId={patientId} open={qrOpen} onClose={() => setQrOpen(false)} />
    </Box>
  )
}

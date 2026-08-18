"use client"

import QrCode2Icon from "@mui/icons-material/QrCode2"
import WarningAmberIcon from "@mui/icons-material/WarningAmber"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import CircularProgress from "@mui/material/CircularProgress"
import Grid from "@mui/material/Grid"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { useSession } from "next-auth/react"
import { useState } from "react"
import { MedicationList } from "@/components/patient/MedicationList"
import { QRModal } from "@/components/shared/QRModal"
import { SOSModal } from "@/components/shared/SOSModal"
import { useMedications } from "@/hooks/useMedications"
import { usePatient } from "@/hooks/usePatient"

export default function PatientDashboardPage() {
  const { data: session } = useSession()
  const { data: patient, isLoading: patientLoading } = usePatient()
  const { data: medications, isLoading: medicationsLoading } = useMedications()
  const [qrOpen, setQrOpen] = useState(false)
  const [sosOpen, setSosOpen] = useState(false)

  const patientId = session?.user.profileId

  if (patientLoading || medicationsLoading || !patientId) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        {patient ? `Welcome back, ${patient.firstName}` : "Welcome back"}
      </Typography>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
              Medications
            </Typography>
            <MedicationList medications={medications ?? []} />
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Emergency profile
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Share a QR code that lets emergency responders view your critical medical
                information without a login.
              </Typography>
              <Button
                variant="outlined"
                startIcon={<QrCode2Icon />}
                onClick={() => setQrOpen(true)}
                fullWidth
              >
                Show QR code
              </Button>
            </Paper>

            <Paper variant="outlined" sx={{ p: 3, borderColor: "error.main" }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                Emergency SOS
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Hold to simulate sending an emergency alert with your medical details.
              </Typography>
              <Button
                variant="contained"
                color="error"
                startIcon={<WarningAmberIcon />}
                onClick={() => setSosOpen(true)}
                fullWidth
              >
                Open SOS
              </Button>
            </Paper>
          </Stack>
        </Grid>
      </Grid>

      <QRModal patientId={patientId} open={qrOpen} onClose={() => setQrOpen(false)} />
      <SOSModal patientId={patientId} open={sosOpen} onClose={() => setSosOpen(false)} />
    </Box>
  )
}

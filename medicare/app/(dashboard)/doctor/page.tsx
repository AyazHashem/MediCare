"use client"

import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import CircularProgress from "@mui/material/CircularProgress"
import Grid from "@mui/material/Grid"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import { PatientList } from "@/components/doctor/PatientList"
import { DoctorPatientsError, useDoctorPatients } from "@/hooks/useDoctorPatients"

export default function DoctorDashboardPage() {
  const { data: patients, isLoading, error } = useDoctorPatients()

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

  const patientCount = patients?.length ?? 0

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Welcome back, Doctor
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Paper variant="outlined" sx={{ p: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Assigned patients
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              {patientCount}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Recent patients
          </Typography>
          <Button component={Link} href="/doctor/patients" size="small">
            View all
          </Button>
        </Box>
        <PatientList patients={(patients ?? []).slice(0, 5)} />
      </Paper>
    </Box>
  )
}

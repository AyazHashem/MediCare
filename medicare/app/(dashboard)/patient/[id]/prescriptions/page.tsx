"use client"

import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import CircularProgress from "@mui/material/CircularProgress"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import { useParams } from "next/navigation"
import { PrescriptionList } from "@/components/patient/PrescriptionList"
import { usePrescriptions } from "@/hooks/usePrescriptions"

export default function PatientPrescriptionsPage() {
  const params = useParams<{ id: string }>()
  const { data: prescriptions, isLoading, error } = usePrescriptions(params.id)

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Prescriptions
      </Typography>

      <Paper variant="outlined" sx={{ p: 3 }}>
        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">Couldn&rsquo;t load prescriptions for this patient.</Alert>
        ) : (
          <PrescriptionList prescriptions={prescriptions ?? []} />
        )}
      </Paper>
    </Box>
  )
}

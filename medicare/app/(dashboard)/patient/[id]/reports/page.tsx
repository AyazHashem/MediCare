"use client"

import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import CircularProgress from "@mui/material/CircularProgress"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import { useParams } from "next/navigation"
import { ReportViewer } from "@/components/patient/ReportViewer"
import { useReports } from "@/hooks/useReports"

export default function PatientReportsPage() {
  const params = useParams<{ id: string }>()
  const { data: reports, isLoading, error } = useReports(params.id)

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Medical reports
      </Typography>

      <Paper variant="outlined" sx={{ p: 3 }}>
        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">Couldn&rsquo;t load reports for this patient.</Alert>
        ) : (
          <ReportViewer reports={reports ?? []} />
        )}
      </Paper>
    </Box>
  )
}

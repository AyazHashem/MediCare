"use client"

import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { useQueryClient } from "@tanstack/react-query"
import { ScannerConfirm } from "@/components/scanner/ScannerConfirm"
import { ScannerPreview } from "@/components/scanner/ScannerPreview"
import { ScannerUpload } from "@/components/scanner/ScannerUpload"
import { useDoctorPatients } from "@/hooks/useDoctorPatients"
import { useScanner } from "@/hooks/useScanner"

export default function ScannerPage() {
  const { phase, parsed, error, scan, confirm, reset } = useScanner()
  const { data: patients } = useDoctorPatients()
  const queryClient = useQueryClient()

  return (
    <Box sx={{ maxWidth: 560 }}>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
        Prescription scanner
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Upload a photo of a prescription — MediCore reads it and extracts the key details for
        you to review before saving.
      </Typography>

      {phase === "saved" ? (
        <Paper variant="outlined" sx={{ p: 4, textAlign: "center" }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
            Prescription saved
          </Typography>
          <Button variant="contained" onClick={reset}>
            Scan another
          </Button>
        </Paper>
      ) : phase === "idle" || phase === "scanning" ? (
        <>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <ScannerUpload isScanning={phase === "scanning"} onFileSelected={scan} />
        </>
      ) : (
        <Stack spacing={3}>
          {parsed && <ScannerPreview parsed={parsed} />}
          {parsed && (
            <ScannerConfirm
              parsed={parsed}
              patients={patients ?? []}
              isSaving={phase === "saving"}
              error={error}
              onCancel={reset}
              onSave={async (patientId, data) => {
                const ok = await confirm(patientId, data)
                if (ok) queryClient.invalidateQueries({ queryKey: ["medications"] })
              }}
            />
          )}
        </Stack>
      )}
    </Box>
  )
}

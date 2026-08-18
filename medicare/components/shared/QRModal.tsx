"use client"

import RefreshIcon from "@mui/icons-material/Refresh"
import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import CircularProgress from "@mui/material/CircularProgress"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import DialogTitle from "@mui/material/DialogTitle"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { useState } from "react"

interface QrResponse {
  qrCode: string
  emergencyUrl: string
  patientName: string
}

interface QRModalProps {
  patientId: string
  open: boolean
  onClose: () => void
}

export function QRModal({ patientId, open, onClose }: QRModalProps) {
  const [data, setData] = useState<QrResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/patients/${patientId}/qr`)
      if (!res.ok) throw new Error()
      setData(await res.json())
    } catch {
      setError("Couldn't load the emergency QR code.")
    } finally {
      setIsLoading(false)
    }
  }

  async function rotate() {
    setIsLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/patients/${patientId}/qr`, { method: "POST" })
      if (!res.ok) throw new Error()
      setData(await res.json())
    } catch {
      setError("Couldn't rotate the emergency link.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{ transition: { onEnter: load } }}
    >
      <DialogTitle>Emergency QR code</DialogTitle>
      <DialogContent>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {isLoading && !data && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {data && (
          <Stack spacing={2} sx={{ alignItems: "center", pb: 1 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- base64 data URL, not an optimizable asset */}
            <img src={data.qrCode} alt="Emergency QR code" width={220} height={220} />
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
              Scanning this code opens {data.patientName}&rsquo;s emergency profile — no login
              required. Rotate it any time to invalidate a link you no longer want shared.
            </Typography>
            <Button
              startIcon={<RefreshIcon />}
              onClick={rotate}
              disabled={isLoading}
              size="small"
            >
              Rotate link
            </Button>
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  )
}

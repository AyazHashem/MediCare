"use client"

import CloseIcon from "@mui/icons-material/Close"
import Box from "@mui/material/Box"
import Chip from "@mui/material/Chip"
import CircularProgress from "@mui/material/CircularProgress"
import Dialog from "@mui/material/Dialog"
import DialogContent from "@mui/material/DialogContent"
import IconButton from "@mui/material/IconButton"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import { useEffect, useRef, useState } from "react"

const HOLD_DURATION_MS = 3000

type Phase = "idle" | "holding" | "activated"

interface MedicalProfile {
  bloodGroup: string | null
  allergies: string[]
  chronicConditions: string[]
  emergencyContact: string | null
  emergencyPhone: string | null
}

interface SOSModalProps {
  patientId: string
  open: boolean
  onClose: () => void
}

export function SOSModal({ patientId, open, onClose }: SOSModalProps) {
  const [phase, setPhase] = useState<Phase>("idle")
  const [progress, setProgress] = useState(0)
  const [profile, setProfile] = useState<MedicalProfile | null>(null)
  const [prevOpen, setPrevOpen] = useState(open)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Reset hold-progress state when the dialog transitions to open, computed
  // during render (not an effect) per React's "adjusting state when a prop
  // changes" pattern — avoids the extra commit an effect-based reset causes.
  if (open !== prevOpen) {
    setPrevOpen(open)
    if (open) {
      setPhase("idle")
      setProgress(0)
    }
  }

  useEffect(() => {
    if (!open) return
    fetch(`/api/patients/${patientId}/medical-profile`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setProfile)
      .catch(() => setProfile(null))
  }, [open, patientId])

  function startHold() {
    if (phase === "activated") return
    setPhase("holding")
    const startedAt = Date.now()
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startedAt
      const pct = Math.min(100, (elapsed / HOLD_DURATION_MS) * 100)
      setProgress(pct)
      if (pct >= 100) {
        clearHoldTimer()
        setPhase("activated")
      }
    }, 50)
  }

  function cancelHold() {
    if (phase === "activated") return
    clearHoldTimer()
    setPhase("idle")
    setProgress(0)
  }

  function clearHoldTimer() {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  useEffect(() => clearHoldTimer, [])

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogContent sx={{ position: "relative", p: 4 }}>
        <IconButton onClick={onClose} sx={{ position: "absolute", top: 8, right: 8 }} aria-label="Close">
          <CloseIcon />
        </IconButton>

        {phase !== "activated" ? (
          <Stack spacing={3} sx={{ alignItems: "center", pt: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Hold for emergency SOS
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: "center" }}>
              Press and hold the button for 3 seconds to simulate an emergency alert. This is a
              UI demonstration only — no responder is actually contacted.
            </Typography>
            <Box
              onPointerDown={startHold}
              onPointerUp={cancelHold}
              onPointerLeave={cancelHold}
              sx={{
                position: "relative",
                width: 120,
                height: 120,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                userSelect: "none",
              }}
            >
              <CircularProgress
                variant="determinate"
                value={progress}
                size={120}
                thickness={3}
                color="error"
                sx={{ position: "absolute" }}
              />
              <Box
                sx={{
                  width: 88,
                  height: 88,
                  borderRadius: "50%",
                  bgcolor: "error.main",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                }}
              >
                SOS
              </Box>
            </Box>
          </Stack>
        ) : (
          <Stack spacing={2} sx={{ pt: 2 }}>
            <Typography variant="h6" color="error.main" sx={{ fontWeight: 700, textAlign: "center" }}>
              Alert activated (simulated)
            </Typography>
            {!profile ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                <CircularProgress size={24} />
              </Box>
            ) : (
              <Stack spacing={1.5}>
                <Typography variant="body2">
                  <strong>Blood group:</strong> {profile.bloodGroup ?? "Not on file"}
                </Typography>
                <Box>
                  <Typography variant="body2" sx={{ mb: 0.5 }}>
                    <strong>Allergies</strong>
                  </Typography>
                  <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap" }}>
                    {profile.allergies.length
                      ? profile.allergies.map((a) => <Chip key={a} label={a} size="small" />)
                      : <Typography variant="body2" color="text.secondary">None on file</Typography>}
                  </Stack>
                </Box>
                <Typography variant="body2">
                  <strong>Emergency contact:</strong>{" "}
                  {profile.emergencyContact
                    ? `${profile.emergencyContact} (${profile.emergencyPhone ?? "no phone on file"})`
                    : "Not on file"}
                </Typography>
              </Stack>
            )}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  )
}

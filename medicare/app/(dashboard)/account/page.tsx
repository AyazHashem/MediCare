"use client"

import Alert from "@mui/material/Alert"
import Avatar from "@mui/material/Avatar"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import CircularProgress from "@mui/material/CircularProgress"
import Divider from "@mui/material/Divider"
import FormControlLabel from "@mui/material/FormControlLabel"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Switch from "@mui/material/Switch"
import TextField from "@mui/material/TextField"
import Tooltip from "@mui/material/Tooltip"
import Typography from "@mui/material/Typography"
import { useSession } from "next-auth/react"
import { useEffect, useState } from "react"

interface Profile {
  firstName: string
  lastName: string
  phoneNumber: string
  address?: string
  specialization?: string
}

export default function AccountSettingsPage() {
  const { data: session, status } = useSession()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const isDoctor = session?.user.role === "DOCTOR"
  const profileId = session?.user.profileId
  const endpoint = isDoctor ? `/api/doctors/${profileId}` : `/api/patients/${profileId}`

  useEffect(() => {
    if (!profileId) return
    fetch(endpoint)
      .then((res) => res.json())
      .then((data) =>
        setProfile({
          firstName: data.firstName ?? "",
          lastName: data.lastName ?? "",
          phoneNumber: data.phoneNumber ?? "",
          address: data.address ?? "",
          specialization: data.specialization ?? "",
        }),
      )
      .finally(() => setIsLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- endpoint is derived from profileId, re-running on it too would double-fetch
  }, [profileId])

  async function handleSave() {
    if (!profile) return
    setIsSaving(true)
    setError(null)
    setSaved(false)
    try {
      const body = isDoctor
        ? {
            firstName: profile.firstName,
            lastName: profile.lastName,
            phoneNumber: profile.phoneNumber,
            specialization: profile.specialization,
          }
        : {
            firstName: profile.firstName,
            lastName: profile.lastName,
            phoneNumber: profile.phoneNumber,
            address: profile.address,
          }

      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) {
        setError("Couldn't save your changes")
        return
      }
      setSaved(true)
    } catch {
      setError("Couldn't save your changes — please try again")
    } finally {
      setIsSaving(false)
    }
  }

  if (status === "loading" || isLoading || !profile) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Account settings
      </Typography>

      <Stack spacing={3} sx={{ maxWidth: 560 }}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Stack direction="row" spacing={2} sx={{ alignItems: "center", mb: 3 }}>
            <Avatar sx={{ bgcolor: "primary.main", width: 56, height: 56 }}>
              {profile.firstName[0]}
              {profile.lastName[0]}
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {profile.firstName} {profile.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {session?.user.email} · {isDoctor ? "Doctor" : "Patient"}
              </Typography>
            </Box>
          </Stack>

          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          {saved && <Alert severity="success" sx={{ mb: 2 }}>Saved.</Alert>}

          <Stack spacing={2}>
            <Stack direction="row" spacing={2}>
              <TextField
                label="First name"
                value={profile.firstName}
                onChange={(e) => setProfile((p) => p && { ...p, firstName: e.target.value })}
                fullWidth
              />
              <TextField
                label="Last name"
                value={profile.lastName}
                onChange={(e) => setProfile((p) => p && { ...p, lastName: e.target.value })}
                fullWidth
              />
            </Stack>
            <TextField
              label="Phone number"
              value={profile.phoneNumber}
              onChange={(e) => setProfile((p) => p && { ...p, phoneNumber: e.target.value })}
              fullWidth
            />
            {isDoctor ? (
              <TextField
                label="Specialization"
                value={profile.specialization}
                onChange={(e) => setProfile((p) => p && { ...p, specialization: e.target.value })}
                fullWidth
              />
            ) : (
              <TextField
                label="Address"
                value={profile.address}
                onChange={(e) => setProfile((p) => p && { ...p, address: e.target.value })}
                fullWidth
              />
            )}
            <Button variant="contained" onClick={handleSave} disabled={isSaving} sx={{ alignSelf: "flex-start" }}>
              {isSaving ? "Saving…" : "Save changes"}
            </Button>
          </Stack>
        </Paper>

        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
            Notifications
          </Typography>
          <Tooltip title="Coming soon — not yet available">
            <span>
              <FormControlLabel control={<Switch disabled />} label="Email reminders" />
            </span>
          </Tooltip>
          <br />
          <Tooltip title="Coming soon — not yet available">
            <span>
              <FormControlLabel control={<Switch disabled />} label="Push notifications" />
            </span>
          </Tooltip>
        </Paper>

        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
            Your data
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Tooltip title="Coming soon — not yet available">
            <span>
              <Button disabled>Download my data</Button>
            </span>
          </Tooltip>
        </Paper>
      </Stack>
    </Box>
  )
}

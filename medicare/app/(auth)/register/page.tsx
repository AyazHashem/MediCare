"use client"

import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Link from "@mui/material/Link"
import Paper from "@mui/material/Paper"
import Tab from "@mui/material/Tab"
import Tabs from "@mui/material/Tabs"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import NextLink from "next/link"
import { useRouter } from "next/navigation"
import { type FormEvent, useState } from "react"

type Role = "patient" | "doctor"

export default function RegisterPage() {
  const router = useRouter()
  const [role, setRole] = useState<Role>("patient")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [specialization, setSpecialization] = useState("")
  const [licenseNumber, setLicenseNumber] = useState("")

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    const endpoint = role === "patient" ? "/api/patients" : "/api/doctors"
    const body =
      role === "patient"
        ? { email, password, firstName, lastName, dateOfBirth }
        : { email, password, firstName, lastName, specialization, licenseNumber }

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Registration failed")
        return
      }

      router.push("/login")
    } catch {
      setError("Registration failed — please try again")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
        p: 2,
      }}
    >
      <Paper sx={{ p: 4, maxWidth: 440, width: "100%" }} elevation={0} variant="outlined">
        <Typography variant="h5" sx={{ mb: 1, fontWeight: 700 }}>
          Create your MediCore account
        </Typography>

        <Tabs value={role} onChange={(_e, value: Role) => setRole(value)} sx={{ mb: 3 }}>
          <Tab label="Patient" value="patient" />
          <Tab label="Doctor" value="doctor" />
        </Tabs>

        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            id="register-email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            fullWidth
          />
          <TextField
            id="register-password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            fullWidth
          />
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              id="register-first-name"
              label="First name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              fullWidth
            />
            <TextField
              id="register-last-name"
              label="Last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              fullWidth
            />
          </Box>

          {role === "patient" ? (
            <TextField
              id="register-dob"
              label="Date of birth"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              required
              fullWidth
            />
          ) : (
            <>
              <TextField
                id="register-specialization"
                label="Specialization"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                required
                fullWidth
              />
              <TextField
                id="register-license"
                label="License number"
                value={licenseNumber}
                onChange={(e) => setLicenseNumber(e.target.value)}
                required
                fullWidth
              />
            </>
          )}

          <Button type="submit" variant="contained" size="large" disabled={isSubmitting} fullWidth>
            {isSubmitting ? "Creating account…" : "Create account"}
          </Button>

          <Typography variant="body2" sx={{ textAlign: "center", color: "text.secondary" }}>
            Already have an account?{" "}
            <Link component={NextLink} href="/login">
              Sign in
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  )
}

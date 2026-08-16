"use client"

import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import Link from "@mui/material/Link"
import Paper from "@mui/material/Paper"
import TextField from "@mui/material/TextField"
import Typography from "@mui/material/Typography"
import { signIn } from "next-auth/react"
import NextLink from "next/link"
import { useRouter } from "next/navigation"
import { type FormEvent, useState } from "react"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [emailError, setEmailError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)

    if (!EMAIL_PATTERN.test(email)) {
      setEmailError("Enter a valid email address")
      return
    }
    setEmailError(null)

    setIsSubmitting(true)
    const result = await signIn("credentials", { email, password, redirect: false })
    setIsSubmitting(false)

    if (!result || result.error) {
      setFormError("Invalid email or password")
      return
    }

    router.push("/patient")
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
      <Paper sx={{ p: 4, maxWidth: 400, width: "100%" }} elevation={0} variant="outlined">
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 700 }}>
          Sign in to MediCore
        </Typography>

        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {formError && <Alert severity="error">{formError}</Alert>}

          <TextField
            id="login-email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={Boolean(emailError)}
            helperText={emailError}
            autoComplete="email"
            fullWidth
          />

          <TextField
            id="login-password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            fullWidth
          />

          <Button type="submit" variant="contained" size="large" disabled={isSubmitting} fullWidth>
            {isSubmitting ? "Signing in…" : "Sign in"}
          </Button>

          <Typography variant="body2" sx={{ textAlign: "center", color: "text.secondary" }}>
            New here?{" "}
            <Link component={NextLink} href="/register">
              Create an account
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  )
}

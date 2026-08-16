"use client"

import LogoutIcon from "@mui/icons-material/Logout"
import MenuIcon from "@mui/icons-material/Menu"
import AppBar from "@mui/material/AppBar"
import Avatar from "@mui/material/Avatar"
import Box from "@mui/material/Box"
import IconButton from "@mui/material/IconButton"
import Menu from "@mui/material/Menu"
import MenuItem from "@mui/material/MenuItem"
import Toolbar from "@mui/material/Toolbar"
import Typography from "@mui/material/Typography"
import { signOut, useSession } from "next-auth/react"
import { useState } from "react"

function greeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

interface HeaderProps {
  onMenuClick?: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const { data: session } = useSession()
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)

  const email = session?.user?.email ?? ""
  const initial = email ? email[0].toUpperCase() : "?"

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{ bgcolor: "background.paper", color: "text.primary", borderBottom: "1px solid #D5E2DC" }}
    >
      <Toolbar sx={{ gap: 2 }}>
        <IconButton
          onClick={onMenuClick}
          edge="start"
          sx={{ display: { xs: "inline-flex", md: "none" } }}
          aria-label="Open navigation menu"
        >
          <MenuIcon />
        </IconButton>

        <Typography variant="body1" sx={{ flex: 1, fontWeight: 600 }}>
          {greeting()}
        </Typography>

        <Box>
          <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} aria-label="Account menu">
            <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: 14 }}>
              {initial}
            </Avatar>
          </IconButton>
          <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
            <MenuItem disabled sx={{ opacity: "1 !important", fontSize: 13, color: "text.secondary" }}>
              {email}
            </MenuItem>
            <MenuItem
              onClick={() => {
                setAnchorEl(null)
                signOut({ callbackUrl: "/login" })
              }}
            >
              <LogoutIcon fontSize="small" sx={{ mr: 1 }} />
              Sign out
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  )
}

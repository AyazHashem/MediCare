"use client"

import CalendarMonthIcon from "@mui/icons-material/CalendarMonth"
import DocumentScannerIcon from "@mui/icons-material/DocumentScanner"
import GroupIcon from "@mui/icons-material/Group"
import HomeIcon from "@mui/icons-material/Home"
import PeopleAltIcon from "@mui/icons-material/PeopleAlt"
import SettingsIcon from "@mui/icons-material/Settings"
import Box from "@mui/material/Box"
import List from "@mui/material/List"
import ListItemButton from "@mui/material/ListItemButton"
import ListItemIcon from "@mui/material/ListItemIcon"
import ListItemText from "@mui/material/ListItemText"
import Typography from "@mui/material/Typography"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { ReactNode } from "react"

export interface NavItem {
  label: string
  href: string
  icon: ReactNode
}

export const PATIENT_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/patient", icon: <HomeIcon /> },
  { label: "Medication Reminders", href: "/calendar", icon: <CalendarMonthIcon /> },
  { label: "Caregiver Sharing", href: "/patient/sharing", icon: <GroupIcon /> },
  { label: "Account Settings", href: "/account", icon: <SettingsIcon /> },
]

export const DOCTOR_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/doctor", icon: <HomeIcon /> },
  { label: "Patients", href: "/doctor/patients", icon: <PeopleAltIcon /> },
  { label: "Scanner", href: "/scanner", icon: <DocumentScannerIcon /> },
  { label: "Medication Reminders", href: "/calendar", icon: <CalendarMonthIcon /> },
  { label: "Account Settings", href: "/account", icon: <SettingsIcon /> },
]

interface SidebarProps {
  items: NavItem[]
  onNavigate?: () => void
}

export function Sidebar({ items, onNavigate }: SidebarProps) {
  const pathname = usePathname()

  return (
    <Box
      sx={{
        width: 240,
        height: "100%",
        bgcolor: "#0F2E27",
        color: "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        py: 3,
      }}
    >
      <Typography
        variant="h6"
        sx={{ px: 3, mb: 3, fontWeight: 700, letterSpacing: "-0.01em" }}
      >
        MediCore
      </Typography>
      <List sx={{ px: 1.5, flex: 1 }}>
        {items.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <ListItemButton
              key={item.href}
              component={Link}
              href={item.href}
              onClick={onNavigate}
              selected={isActive}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                color: "rgba(255,255,255,0.85)",
                "&.Mui-selected": {
                  bgcolor: "rgba(255,255,255,0.12)",
                  color: "#FFFFFF",
                },
                "&:hover": { bgcolor: "rgba(255,255,255,0.08)" },
              }}
            >
              <ListItemIcon sx={{ color: "inherit", minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          )
        })}
      </List>
    </Box>
  )
}

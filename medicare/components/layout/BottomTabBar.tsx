"use client"

import Box from "@mui/material/Box"
import BottomNavigation from "@mui/material/BottomNavigation"
import BottomNavigationAction from "@mui/material/BottomNavigationAction"
import Paper from "@mui/material/Paper"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import type { NavItem } from "./Sidebar"

interface BottomTabBarProps {
  items: NavItem[]
}

// Mobile-only bottom nav mirroring the sidebar. Caps at 4 items (plus the
// nav itself) to stay legible at phone widths — matches the sidebar's item
// count for both PATIENT_NAV_ITEMS and DOCTOR_NAV_ITEMS today; if a role's
// nav grows past 4, trim what's shown here rather than cramming more in.
export function BottomTabBar({ items }: BottomTabBarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const current = items.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))

  return (
    <Paper
      elevation={3}
      sx={{
        display: { xs: "block", md: "none" },
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10,
      }}
    >
      <BottomNavigation
        showLabels
        value={current?.href ?? items[0]?.href}
        onChange={(_e, value: string) => router.push(value)}
      >
        {items.slice(0, 4).map((item) => (
          <BottomNavigationAction
            key={item.href}
            label={item.label}
            value={item.href}
            icon={item.icon}
            component={Link}
            href={item.href}
          />
        ))}
      </BottomNavigation>
      <Box sx={{ height: "env(safe-area-inset-bottom)" }} />
    </Paper>
  )
}

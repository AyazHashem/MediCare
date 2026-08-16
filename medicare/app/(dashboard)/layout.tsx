"use client"

import Box from "@mui/material/Box"
import CircularProgress from "@mui/material/CircularProgress"
import Drawer from "@mui/material/Drawer"
import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
import { useState } from "react"
import { BottomTabBar } from "@/components/layout/BottomTabBar"
import { Header } from "@/components/layout/Header"
import { DOCTOR_NAV_ITEMS, PATIENT_NAV_ITEMS, Sidebar } from "@/components/layout/Sidebar"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)

  if (status === "loading") {
    return (
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
        <CircularProgress />
      </Box>
    )
  }

  if (status === "unauthenticated" || !session?.user) {
    redirect("/login")
  }

  const items = session.user.role === "DOCTOR" ? DOCTOR_NAV_ITEMS : PATIENT_NAV_ITEMS

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Box sx={{ display: { xs: "none", md: "block" } }}>
        <Sidebar items={items} />
      </Box>

      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <Sidebar items={items} onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <Header onMenuClick={() => setMobileOpen(true)} />
        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 4 }, pb: { xs: 10, md: 4 } }}>
          {children}
        </Box>
        <BottomTabBar items={items} />
      </Box>
    </Box>
  )
}

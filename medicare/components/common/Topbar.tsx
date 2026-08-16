"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useSession, signOut } from "next-auth/react"
import {
  Menu,
  X,
  HeartPulse,
  LayoutDashboard,
  Users,
  ScanLine,
  CalendarDays,
  ShieldAlert,
  LogOut,
  Bell,
  Stethoscope,
  UserCheck,
} from "lucide-react"

export function Topbar() {
  const { data: session } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const role = session?.user?.role || "PATIENT"
  const isDoctor = role === "DOCTOR"
  const patientId = session?.user?.patientId || session?.user?.id

  const patientNav = [
    { name: "Overview", href: "/patient", icon: LayoutDashboard },
    { name: "Medication Schedule", href: "/calendar", icon: CalendarDays },
    { name: "Prescription Scanner", href: "/scanner", icon: ScanLine },
  ]

  const doctorNav = [
    { name: "Clinical Workspace", href: "/doctor", icon: LayoutDashboard },
    { name: "Patient Directory", href: "/doctor/patients", icon: Users },
    { name: "OCR Prescription Studio", href: "/scanner", icon: ScanLine },
    { name: "Medication Calendar", href: "/calendar", icon: CalendarDays },
  ]

  const navItems = isDoctor ? doctorNav : patientNav

  return (
    <header className="h-16 border-b border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between">
      {/* Mobile Toggle & Brand */}
      <div className="flex items-center gap-3 md:hidden">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center text-white">
            <HeartPulse className="w-5 h-5" />
          </div>
          <span className="font-bold text-base text-slate-900 dark:text-white">
            MediCore
          </span>
        </div>
      </div>

      {/* Desktop Search / Status */}
      <div className="hidden md:flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Clinical System Online & Synchronized
        </span>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3">
        {!isDoctor && patientId && (
          <Link
            href={`/emergency/${patientId}`}
            target="_blank"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 text-white shadow-sm hover:bg-rose-700 transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Emergency Card
          </Link>
        )}

        {/* User Pill */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200 dark:border-slate-800">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-teal-500 to-emerald-500 flex items-center justify-center text-white font-bold text-xs shadow-sm">
            {isDoctor ? "Dr" : session?.user?.name?.[0] || "U"}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-semibold text-slate-900 dark:text-white leading-tight">
              {session?.user?.name || session?.user?.email}
            </p>
            <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 uppercase">
              {role}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4 space-y-2 md:hidden shadow-2xl z-40 animate-in slide-in-from-top-2">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 hover:text-teal-600"
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </Link>
          ))}
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      )}
    </header>
  )
}

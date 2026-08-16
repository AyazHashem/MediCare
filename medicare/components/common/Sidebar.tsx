"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import {
  HeartPulse,
  LayoutDashboard,
  Users,
  Pill,
  ScanLine,
  CalendarDays,
  QrCode,
  LogOut,
  ShieldAlert,
  UserCheck,
  Stethoscope,
} from "lucide-react"

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const role = session?.user?.role || "PATIENT"
  const isDoctor = role === "DOCTOR"
  const patientId = session?.user?.patientId || session?.user?.id

  const patientNav = [
    {
      name: "Overview",
      href: "/patient",
      icon: LayoutDashboard,
    },
    {
      name: "Medication Schedule",
      href: "/calendar",
      icon: CalendarDays,
    },
    {
      name: "Prescription Scanner",
      href: "/scanner",
      icon: ScanLine,
    },
  ]

  const doctorNav = [
    {
      name: "Clinical Workspace",
      href: "/doctor",
      icon: LayoutDashboard,
    },
    {
      name: "Patient Directory",
      href: "/doctor/patients",
      icon: Users,
    },
    {
      name: "OCR Prescription Studio",
      href: "/scanner",
      icon: ScanLine,
    },
    {
      name: "Medication Calendar",
      href: "/calendar",
      icon: CalendarDays,
    },
  ]

  const navItems = isDoctor ? doctorNav : patientNav

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col border-r border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl h-screen sticky top-0">
      {/* Brand Header */}
      <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-200/80 dark:border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-teal-500/25">
          <HeartPulse className="w-6 h-6" />
        </div>
        <div>
          <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-slate-900 via-teal-900 to-slate-800 dark:from-white dark:via-teal-200 dark:to-slate-200 bg-clip-text text-transparent">
            MediCore
          </span>
          <span className="block text-[10px] uppercase font-bold tracking-wider text-teal-600 dark:text-teal-400">
            {isDoctor ? "Doctor Portal" : "Patient Portal"}
          </span>
        </div>
      </div>

      {/* Role Pill Banner */}
      <div className="p-4">
        <div className="px-3.5 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200/60 dark:border-teal-800/40 flex items-center gap-2.5">
          {isDoctor ? (
            <Stethoscope className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          ) : (
            <UserCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-teal-900 dark:text-teal-200 truncate">
              {session?.user?.name || session?.user?.email}
            </p>
            <p className="text-[10px] text-teal-700/80 dark:text-teal-400/80 font-medium">
              Signed in as {role}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 space-y-1.5 overflow-y-auto">
        <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase mb-2">
          Navigation
        </p>
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-teal-600 text-white shadow-md shadow-teal-600/20 font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-400"}`} />
              {item.name}
            </Link>
          )
        })}

        {!isDoctor && patientId && (
          <div className="pt-4">
            <p className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase mb-2">
              Emergency
            </p>
            <Link
              href={`/emergency/${patientId}`}
              target="_blank"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40 transition-colors"
            >
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              Public Emergency Card
            </Link>
          </div>
        )}
      </nav>

      {/* User Footer & Logout */}
      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  )
}

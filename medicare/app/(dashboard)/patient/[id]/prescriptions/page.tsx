"use client"

import React from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { usePatient, usePatientPrescriptions } from "@/hooks/usePatient"
import { PrescriptionList } from "@/components/patient/PrescriptionList"
import { BloodGroupBadge } from "@/components/common/Badge"
import { formatDate, calculateAge } from "@/lib/utils"
import {
  ArrowLeft,
  FileText,
  ScanLine,
  Loader2,
  Calendar,
  User,
} from "lucide-react"

export default function PatientPrescriptionsPage() {
  const params = useParams()
  const { data: session } = useSession()

  const patientId = params?.id as string
  const isDoctor = session?.user?.role === "DOCTOR"

  const { data: patient, isLoading: loadingPatient } = usePatient(patientId)
  const { data: prescriptions = [], isLoading: loadingPrescriptions } =
    usePatientPrescriptions(patientId)

  if (loadingPatient || loadingPrescriptions) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm font-medium">Loading prescriptions...</p>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="p-12 text-center">
        <p className="text-sm text-slate-500">Patient not found</p>
        <Link
          href={isDoctor ? "/doctor" : "/patient"}
          className="mt-4 text-xs font-bold text-teal-600 underline"
        >
          Return to Dashboard
        </Link>
      </div>
    )
  }

  const profile = patient.medicalProfile

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link
            href={`/patient/${patient.id}`}
            className="hover:text-teal-600 flex items-center gap-1 font-semibold"
          >
            <ArrowLeft className="w-4 h-4" /> Patient Clinical Chart
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white font-medium">
            Prescriptions
          </span>
        </div>

        <Link
          href="/scanner"
          className="px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/25 flex items-center gap-2 transition-all hover:scale-105"
        >
          <ScanLine className="w-4 h-4" /> Scan Physical Rx
        </Link>
      </div>

      {/* Patient Header Banner */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 font-extrabold text-xl flex items-center justify-center shadow-lg">
            {patient.firstName[0]}
            {patient.lastName[0]}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight">
                {patient.firstName} {patient.lastName} — Prescriptions Archive
              </h1>
              {profile?.bloodGroup && (
                <BloodGroupBadge group={profile.bloodGroup} />
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-3">
              <span>
                Born {formatDate(patient.dateOfBirth)} (
                {calculateAge(patient.dateOfBirth)})
              </span>
              {patient.phoneNumber && <span>• {patient.phoneNumber}</span>}
              {patient.user?.email && <span>• {patient.user.email}</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-purple-300">
          <FileText className="w-4 h-4 text-purple-400" />
          <span>{prescriptions.length} Total Records</span>
        </div>
      </div>

      {/* Prescription List */}
      <PrescriptionList prescriptions={prescriptions} />
    </div>
  )
}

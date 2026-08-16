"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useDoctorPatients } from "@/hooks/useDoctor"
import { DoctorPatientList } from "@/components/doctor/DoctorPatientList"
import { PrescribeMedicationModal } from "@/components/doctor/PrescribeMedicationModal"
import { MetricCard } from "@/components/common/MetricCard"
import { Patient } from "@/types"
import {
  Users,
  Pill,
  ScanLine,
  CalendarDays,
  Plus,
  Stethoscope,
  ShieldAlert,
  Loader2,
} from "lucide-react"

export default function DoctorDashboardPage() {
  const { data: session } = useSession()
  const doctorId = session?.user?.doctorId || session?.user?.id

  const { data: patients = [], isLoading } = useDoctorPatients()
  const [selectedPatientForRx, setSelectedPatientForRx] = useState<Patient | null>(null)
  const [prescribeModalOpen, setPrescribeModalOpen] = useState(false)

  const handleOpenPrescribe = (patient: Patient) => {
    setSelectedPatientForRx(patient)
    setPrescribeModalOpen(true)
  }

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm font-medium">Loading clinical directory...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Doctor Clinical Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-teal-950 to-slate-950 border border-teal-800/40 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-teal-500/20">
            <Stethoscope className="w-8 h-8 text-slate-950" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {session?.user?.name || "Doctor Clinical Workspace"}
            </h1>
            <p className="text-xs text-teal-300/80 mt-1">
              Active Clinical Practice • MediCore Central Station
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/scanner"
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 flex items-center gap-2 transition-colors"
          >
            <ScanLine className="w-4 h-4 text-teal-400" /> AI OCR Scanner
          </Link>
          <Link
            href="/calendar"
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 flex items-center gap-2 transition-colors"
          >
            <CalendarDays className="w-4 h-4 text-emerald-400" /> Medication Calendar
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Assigned Patients"
          value={patients.length}
          subtitle="Registered in clinical caseload"
          icon={Users}
          color="teal"
        />
        <MetricCard
          title="Prescriptions Issued"
          value={patients.reduce((acc, p) => acc + (p.prescriptions?.length || 0), 0)}
          subtitle="Physical & OCR digitalized"
          icon={Pill}
          color="emerald"
        />
        <MetricCard
          title="Diagnostic Reports"
          value={patients.reduce((acc, p) => acc + (p.reports?.length || 0), 0)}
          subtitle="Lab tests & imaging"
          icon={CalendarDays}
          color="blue"
        />
        <MetricCard
          title="High Alert Patients"
          value={patients.filter((p) => (p.medicalProfile?.allergies?.length || 0) > 0).length}
          subtitle="Documented severe allergies"
          icon={ShieldAlert}
          color="rose"
        />
      </div>

      {/* Patients Section Header */}
      <div className="flex items-center justify-between pt-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Assigned Patient Caseload
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select a patient to view their full longitudinal clinical chart or authorize medications.
          </p>
        </div>
      </div>

      {/* Patient List */}
      <DoctorPatientList
        patients={patients}
        onPrescribe={handleOpenPrescribe}
      />

      {/* Prescribe Modal */}
      {selectedPatientForRx && doctorId && (
        <PrescribeMedicationModal
          isOpen={prescribeModalOpen}
          onClose={() => setPrescribeModalOpen(false)}
          patientId={selectedPatientForRx.id}
          doctorId={doctorId}
          patientName={`${selectedPatientForRx.firstName} ${selectedPatientForRx.lastName}`}
        />
      )}
    </div>
  )
}

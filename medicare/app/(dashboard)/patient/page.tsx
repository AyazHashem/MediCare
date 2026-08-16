"use client"

import React, { useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { usePatient, usePatientMedications, usePatientReports, usePatientPrescriptions } from "@/hooks/usePatient"
import { MedicationList } from "@/components/patient/MedicationList"
import { PrescriptionList } from "@/components/patient/PrescriptionList"
import { ReportViewer } from "@/components/patient/ReportViewer"
import { QRCodeModal } from "@/components/patient/QRCodeModal"
import { MedicalProfileModal } from "@/components/patient/MedicalProfileModal"
import { MetricCard } from "@/components/common/MetricCard"
import { BloodGroupBadge, AllergyBadge } from "@/components/common/Badge"
import { formatDate, calculateAge } from "@/lib/utils"
import { Medication } from "@/types"
import {
  Pill,
  QrCode,
  FileSpreadsheet,
  FileText,
  ShieldAlert,
  Edit3,
  Calendar,
  Phone,
  User,
  HeartPulse,
  ScanLine,
  Loader2,
} from "lucide-react"

export default function PatientDashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [qrModalOpen, setQrModalOpen] = useState(false)
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"medications" | "prescriptions" | "reports">("medications")

  const patientId = session?.user?.patientId || session?.user?.id

  const { data: patient, isLoading: loadingPatient } = usePatient(patientId)
  const { data: medications = [], isLoading: loadingMeds } = usePatientMedications(patientId)
  const { data: reports = [] } = usePatientReports(patientId)
  const { data: prescriptions = [] } = usePatientPrescriptions(patientId)

  // Redirect doctor if they accidentally access patient home
  React.useEffect(() => {
    if (session?.user?.role === "DOCTOR") {
      router.replace("/doctor")
    }
  }, [session, router])

  if (status === "loading" || loadingPatient) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm font-medium">Loading clinical profile...</p>
      </div>
    )
  }

  const activeMeds = (medications as Medication[]).filter((m: Medication) => m.status === "ACTIVE")
  const medicalProfile = patient?.medicalProfile

  return (
    <div className="space-y-6">
      {/* Patient Profile Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-teal-900 via-slate-900 to-slate-950 border border-teal-800/40 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-full bg-teal-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-teal-500/20">
              {patient?.firstName?.[0] || "P"}
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight">
                  {patient?.firstName} {patient?.lastName}
                </h1>
                {medicalProfile?.bloodGroup && (
                  <BloodGroupBadge group={medicalProfile.bloodGroup} />
                )}
              </div>
              <p className="text-xs text-teal-200/80 mt-1 flex flex-wrap items-center gap-3">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> Born {formatDate(patient?.dateOfBirth)} (
                  {calculateAge(patient?.dateOfBirth)})
                </span>
                {patient?.phoneNumber && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" /> {patient.phoneNumber}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setProfileModalOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-200 flex items-center gap-2 transition-all"
            >
              <Edit3 className="w-3.5 h-3.5" /> Edit Profile
            </button>
            <button
              onClick={() => setQrModalOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/25 flex items-center gap-2 transition-all hover:scale-105"
            >
              <QrCode className="w-4 h-4" /> Emergency QR Pass
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Medications"
          value={activeMeds.length}
          subtitle="Currently prescribed regimens"
          icon={Pill}
          color="teal"
        />
        <MetricCard
          title="Total Prescriptions"
          value={prescriptions.length}
          subtitle="Physical & OCR records"
          icon={FileText}
          color="purple"
        />
        <MetricCard
          title="Diagnostic Reports"
          value={reports.length}
          subtitle="Lab tests & imaging"
          icon={FileSpreadsheet}
          color="blue"
        />
        <MetricCard
          title="Severe Allergies"
          value={medicalProfile?.allergies?.length || 0}
          subtitle="Critical alert list"
          icon={ShieldAlert}
          color="rose"
        />
      </div>

      {/* Critical Health Snapshot Card */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Critical Medical Snapshot
            </h3>
          </div>
          <button
            onClick={() => setProfileModalOpen(true)}
            className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline"
          >
            Update
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Allergies */}
          <div>
            <span className="block font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5">
              Severe Allergies
            </span>
            {medicalProfile?.allergies && medicalProfile.allergies.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {medicalProfile.allergies.map((all, i) => (
                  <AllergyBadge key={i} name={all} />
                ))}
              </div>
            ) : (
              <span className="text-slate-500 italic">No known severe allergies recorded.</span>
            )}
          </div>

          {/* Chronic Conditions */}
          <div>
            <span className="block font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5">
              Chronic Conditions
            </span>
            {medicalProfile?.chronicConditions && medicalProfile.chronicConditions.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {medicalProfile.chronicConditions.map((cond, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 font-medium"
                  >
                    {cond}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-slate-500 italic">No chronic conditions listed.</span>
            )}
          </div>

          {/* Emergency Contact */}
          <div>
            <span className="block font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5">
              Emergency Contact
            </span>
            {medicalProfile?.emergencyContact ? (
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {medicalProfile.emergencyContact}{" "}
                {medicalProfile.emergencyPhone && (
                  <span className="text-slate-500 font-normal">
                    ({medicalProfile.emergencyPhone})
                  </span>
                )}
              </p>
            ) : (
              <span className="text-slate-500 italic">Not specified yet.</span>
            )}
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-6">
        <button
          onClick={() => setActiveTab("medications")}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "medications"
              ? "border-teal-600 text-teal-600 dark:text-teal-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
          }`}
        >
          <Pill className="w-4 h-4" /> Medication Regimens ({medications.length})
        </button>
        <button
          onClick={() => setActiveTab("prescriptions")}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "prescriptions"
              ? "border-teal-600 text-teal-600 dark:text-teal-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
          }`}
        >
          <FileText className="w-4 h-4" /> Prescriptions ({prescriptions.length})
        </button>
        <button
          onClick={() => setActiveTab("reports")}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "reports"
              ? "border-teal-600 text-teal-600 dark:text-teal-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" /> Diagnostic Reports ({reports.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "medications" && (
        <MedicationList medications={medications} />
      )}
      {activeTab === "prescriptions" && (
        <PrescriptionList prescriptions={prescriptions} />
      )}
      {activeTab === "reports" && (
        <ReportViewer reports={reports} />
      )}

      {/* Modals */}
      {patientId && (
        <>
          <QRCodeModal
            isOpen={qrModalOpen}
            onClose={() => setQrModalOpen(false)}
            patientId={patientId}
          />
          <MedicalProfileModal
            isOpen={profileModalOpen}
            onClose={() => setProfileModalOpen(false)}
            patientId={patientId}
            initialProfile={medicalProfile}
          />
        </>
      )}
    </div>
  )
}

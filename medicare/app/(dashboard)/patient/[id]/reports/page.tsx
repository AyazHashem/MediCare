"use client"

import React, { useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { usePatient, usePatientReports, useAddPatientReport } from "@/hooks/usePatient"
import { ReportViewer } from "@/components/patient/ReportViewer"
import { Modal } from "@/components/common/Modal"
import { BloodGroupBadge } from "@/components/common/Badge"
import { formatDate, calculateAge } from "@/lib/utils"
import { useToast } from "@/components/Providers"
import {
  ArrowLeft,
  FileSpreadsheet,
  Plus,
  Loader2,
  Calendar,
  User,
  Filter,
} from "lucide-react"

export default function PatientReportsPage() {
  const params = useParams()
  const { data: session } = useSession()
  const { showToast } = useToast()

  const patientId = params?.id as string
  const isDoctor = session?.user?.role === "DOCTOR"

  const { data: patient, isLoading: loadingPatient } = usePatient(patientId)
  const { data: reports = [], isLoading: loadingReports } = usePatientReports(patientId)
  const addReportMutation = useAddPatientReport(patientId)

  const [addReportModalOpen, setAddReportModalOpen] = useState(false)
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>("ALL")

  // Add Report Form state
  const [reportTitle, setReportTitle] = useState("")
  const [reportType, setReportType] = useState("LAB")
  const [reportNotes, setReportNotes] = useState("")
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0])

  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await addReportMutation.mutateAsync({
        title: reportTitle,
        type: reportType,
        notes: reportNotes,
        reportedAt: reportDate,
      })
      showToast("success", "Diagnostic report saved to chart")
      setAddReportModalOpen(false)
      setReportTitle("")
      setReportNotes("")
    } catch (err: any) {
      showToast("error", err?.message || "Failed to save report")
    }
  }

  if (loadingPatient || loadingReports) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm font-medium">Loading diagnostic reports...</p>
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

  const filteredReports =
    selectedTypeFilter === "ALL"
      ? reports
      : reports.filter((r) => r.type === selectedTypeFilter)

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
            Diagnostic Reports
          </span>
        </div>

        {isDoctor && (
          <button
            onClick={() => setAddReportModalOpen(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/25 flex items-center gap-2 transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4" /> Add Diagnostic Report
          </button>
        )}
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
                {patient.firstName} {patient.lastName} — Reports & Diagnostics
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

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-blue-300">
          <FileSpreadsheet className="w-4 h-4 text-blue-400" />
          <span>{reports.length} Total Reports</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {["ALL", "LAB", "IMAGING", "CONSULTATION", "OTHER"].map((type) => (
          <button
            key={type}
            onClick={() => setSelectedTypeFilter(type)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              selectedTypeFilter === type
                ? "bg-teal-600 text-white shadow-sm"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
            }`}
          >
            {type === "ALL" ? "All Reports" : type} (
            {type === "ALL"
              ? reports.length
              : reports.filter((r) => r.type === type).length}
            )
          </button>
        ))}
      </div>

      {/* Reports Viewer */}
      <ReportViewer
        reports={filteredReports}
        isDoctorView={isDoctor}
        onAddReport={() => setAddReportModalOpen(true)}
      />

      {/* Add Report Modal */}
      <Modal
        isOpen={addReportModalOpen}
        onClose={() => setAddReportModalOpen(false)}
        title="Add Diagnostic / Lab Report"
        description="Attach medical tests, laboratory bloodwork, or imaging notes to this chart."
        maxWidth="md"
      >
        <form onSubmit={handleSaveReport} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Report Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Complete Blood Count (CBC) or Chest X-Ray"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Report Type
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              >
                <option value="LAB">Lab Test</option>
                <option value="IMAGING">Imaging / Radiology</option>
                <option value="CONSULTATION">Consultation</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Reported Date
              </label>
              <input
                type="date"
                required
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Clinical Observations & Notes
            </label>
            <textarea
              rows={3}
              placeholder="Summary of findings, normal/abnormal metrics..."
              value={reportNotes}
              onChange={(e) => setReportNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setAddReportModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addReportMutation.isPending}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/25"
            >
              Save Report to Chart
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

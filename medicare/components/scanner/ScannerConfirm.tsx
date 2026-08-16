"use client"

import React, { useState } from "react"
import { ParsedPrescription, Patient, Doctor } from "@/types"
import { useConfirmPrescription } from "@/hooks/useScanner"
import { useToast } from "@/components/Providers"
import {
  Pill,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Stethoscope,
  Loader2,
  Sparkles,
} from "lucide-react"

interface ScannerConfirmProps {
  parsedData: ParsedPrescription
  patientId: string
  doctorId: string
  patients?: Patient[]
  doctors?: Doctor[]
  isDoctor: boolean
  onSuccess: () => void
  onCancel?: () => void
}

export function ScannerConfirm({
  parsedData,
  patientId: initialPatientId,
  doctorId: initialDoctorId,
  patients = [],
  doctors = [],
  isDoctor,
  onSuccess,
  onCancel,
}: ScannerConfirmProps) {
  const { showToast } = useToast()
  const confirmMutation = useConfirmPrescription()

  const [targetPatientId, setTargetPatientId] = useState(initialPatientId)
  const [targetDoctorId, setTargetDoctorId] = useState(initialDoctorId)

  const [drugName, setDrugName] = useState(parsedData.drugName)
  const [dosage, setDosage] = useState(parsedData.dosage)
  const [frequency, setFrequency] = useState(parsedData.frequency)
  const [startDate, setStartDate] = useState(
    parsedData.startDate
      ? new Date(parsedData.startDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  )
  const [endDate, setEndDate] = useState(
    parsedData.endDate
      ? new Date(parsedData.endDate).toISOString().split("T")[0]
      : ""
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!targetPatientId) {
      showToast("error", "Please select a patient for this prescription")
      return
    }
    if (!targetDoctorId) {
      showToast("error", "Doctor attribution is required")
      return
    }

    try {
      await confirmMutation.mutateAsync({
        patientId: targetPatientId,
        doctorId: targetDoctorId,
        parsedData: {
          drugName,
          dosage,
          frequency,
          startDate,
          endDate: endDate || null,
          rawText: parsedData.rawText,
        },
      })
      showToast("success", `Successfully added ${drugName} to medication schedule`)
      onSuccess()
    } catch (err: any) {
      showToast("error", err?.message || "Failed to confirm prescription")
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xl space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              OCR Verification & Confirmation
            </h3>
            <p className="text-[11px] text-slate-500">
              Verify clinical parameters extracted by AI Vision
            </p>
          </div>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
          Ready to Save
        </span>
      </div>

      {/* Target Patient / Doctor Selection */}
      {isDoctor && patients.length > 0 ? (
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <User className="w-3.5 h-3.5" /> Assign to Patient
          </label>
          <select
            value={targetPatientId}
            onChange={(e) => setTargetPatientId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-medium"
          >
            <option value="">-- Select Patient --</option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.firstName} {p.lastName} (DOB: {new Date(p.dateOfBirth).toLocaleDateString()})
              </option>
            ))}
          </select>
        </div>
      ) : !isDoctor && doctors.length > 0 ? (
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
            <Stethoscope className="w-3.5 h-3.5" /> Prescribing Doctor
          </label>
          <select
            value={targetDoctorId}
            onChange={(e) => setTargetDoctorId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-medium"
          >
            <option value="">-- Select Doctor --</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                Dr. {d.firstName} {d.lastName} ({d.specialization})
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {/* Drug Name */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
          Drug Name
        </label>
        <div className="relative">
          <Pill className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            required
            value={drugName}
            onChange={(e) => setDrugName(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white font-semibold"
          />
        </div>
      </div>

      {/* Dosage & Frequency */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Strength / Dosage
          </label>
          <input
            type="text"
            required
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Frequency
          </label>
          <input
            type="text"
            required
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Start & End Date */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Course Start Date
          </label>
          <input
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Course End Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* OCR Text Log */}
      <details className="pt-2 text-xs text-slate-500">
        <summary className="cursor-pointer font-semibold text-slate-400 hover:text-slate-200 mb-2">
          View Optical Character Recognition Log
        </summary>
        <pre className="p-3 rounded-xl bg-slate-950 text-slate-300 font-mono text-[11px] whitespace-pre-wrap border border-slate-800 max-h-36 overflow-y-auto">
          {parsedData.rawText}
        </pre>
      </details>

      {/* Actions */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={confirmMutation.isPending}
          className="py-3 px-5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-lg shadow-teal-600/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 hover:scale-105"
        >
          {confirmMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" /> Save Prescription
            </>
          )}
        </button>
      </div>
    </form>
  )
}

"use client"

import React, { useState } from "react"
import { Modal } from "@/components/common/Modal"
import { usePrescribeMedication } from "@/hooks/useMedications"
import { useToast } from "@/components/Providers"
import { Pill, Clock, Calendar, AlertCircle, Loader2 } from "lucide-react"

interface PrescribeMedicationModalProps {
  isOpen: boolean
  onClose: () => void
  patientId: string
  doctorId: string
  patientName?: string
}

const COMMON_DOSAGES = ["250mg", "500mg", "1000mg", "10mg", "20mg", "5mg", "1 puff", "5ml"]
const COMMON_FREQUENCIES = [
  "Once daily (Morning)",
  "Twice daily (Morning & Night)",
  "Three times daily (After meals)",
  "Four times daily",
  "Once daily at Bedtime",
  "As needed (PRN)",
]

export function PrescribeMedicationModal({
  isOpen,
  onClose,
  patientId,
  doctorId,
  patientName,
}: PrescribeMedicationModalProps) {
  const { showToast } = useToast()
  const prescribeMutation = usePrescribeMedication(patientId)

  const [name, setName] = useState("")
  const [dosage, setDosage] = useState("500mg")
  const [frequency, setFrequency] = useState("Once daily (Morning)")
  const [instructions, setInstructions] = useState("Take after food with water")
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  )
  const [endDate, setEndDate] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await prescribeMutation.mutateAsync({
        patientId,
        doctorId,
        name,
        dosage,
        frequency,
        instructions,
        startDate,
        endDate: endDate || null,
      })
      showToast("success", `Prescription for ${name} created successfully`)
      onClose()
      // Reset form
      setName("")
    } catch (err: any) {
      showToast("error", err?.message || "Failed to prescribe medication")
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Prescribe New Medication Regimen"
      description={
        patientName
          ? `Authorizing new medication course for ${patientName}`
          : "Add structured medication to patient's clinical chart"
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Drug Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Drug / Molecule Name
          </label>
          <div className="relative">
            <Pill className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              placeholder="e.g. Amoxicillin / Clavulanate"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/40 font-medium"
            />
          </div>
        </div>

        {/* Dosage */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Strength / Dosage
          </label>
          <input
            type="text"
            required
            value={dosage}
            onChange={(e) => setDosage(e.target.value)}
            placeholder="e.g. 500mg or 10ml"
            className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white mb-2"
          />
          <div className="flex flex-wrap gap-1.5">
            {COMMON_DOSAGES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDosage(d)}
                className={`px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors ${
                  dosage === d
                    ? "bg-teal-600 border-teal-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-teal-500"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Frequency */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Frequency / Administration Schedule
          </label>
          <div className="relative mb-2">
            <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {COMMON_FREQUENCIES.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFrequency(f)}
                className={`px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors ${
                  frequency === f
                    ? "bg-teal-600 border-teal-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-teal-500"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Instructions */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Clinical Instructions & Warnings (Optional)
          </label>
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="e.g. Take with food, avoid alcohol"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
          />
        </div>

        {/* Date Ranges */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Start Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              End Date (Optional)
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={prescribeMutation.isPending}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/25 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {prescribeMutation.isPending && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            Authorize & Prescribe
          </button>
        </div>
      </form>
    </Modal>
  )
}

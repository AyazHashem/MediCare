"use client"

import React from "react"
import { Medication } from "@/types"
import { StatusBadge } from "@/components/common/Badge"
import { formatDate } from "@/lib/utils"
import { Pill, Calendar, Clock, Stethoscope, Sparkles, AlertCircle } from "lucide-react"

interface MedicationCardProps {
  medication: Medication
  isDoctorView?: boolean
  onEdit?: (med: Medication) => void
  onCancel?: (medId: string) => void
}

export function MedicationCard({
  medication,
  isDoctorView = false,
  onEdit,
  onCancel,
}: MedicationCardProps) {
  const isCancelled = medication.status === "CANCELLED"
  const isCompleted = medication.status === "COMPLETED"

  return (
    <div
      className={`p-5 rounded-2xl border transition-all duration-200 ${
        isCancelled
          ? "bg-slate-50/50 dark:bg-slate-900/40 border-slate-200/60 dark:border-slate-800/60 opacity-75"
          : "bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-teal-500/30"
      }`}
    >
      {/* Top row: Name, Dosage, Status */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              isCancelled
                ? "bg-slate-100 dark:bg-slate-800 text-slate-400"
                : "bg-teal-500/10 text-teal-600 dark:bg-teal-500/20 dark:text-teal-400"
            }`}
          >
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-base text-slate-900 dark:text-white leading-tight">
                {medication.name}
              </h4>
              {medication.fromScan && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                  <Sparkles className="w-3 h-3" /> AI Scan
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-teal-600 dark:text-teal-400 mt-0.5">
              {medication.dosage}
            </p>
          </div>
        </div>

        <StatusBadge status={medication.status} />
      </div>

      {/* Frequency & Instructions */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>Frequency: </span>
          <strong className="text-slate-800 dark:text-slate-200">
            {medication.frequency}
          </strong>
        </div>

        {medication.instructions && (
          <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950/60 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-teal-500 shrink-0 mt-0.5" />
            <span>{medication.instructions}</span>
          </div>
        )}
      </div>

      {/* Doctor & Date Range */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        {medication.doctor && (
          <div className="flex items-center gap-1.5">
            <Stethoscope className="w-3.5 h-3.5 text-slate-400" />
            <span>
              Dr. {medication.doctor.firstName} {medication.doctor.lastName}
            </span>
          </div>
        )}

        <div className="flex items-center gap-1.5 font-mono text-[11px]">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>
            {formatDate(medication.startDate)}
            {medication.endDate
              ? ` → ${formatDate(medication.endDate)}`
              : " (Ongoing)"}
          </span>
        </div>
      </div>

      {/* Doctor Actions */}
      {isDoctorView && medication.status === "ACTIVE" && (
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
          {onEdit && (
            <button
              onClick={() => onEdit(medication)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-950/40 border border-teal-200 dark:border-teal-800 transition-colors"
            >
              Modify Regimen
            </button>
          )}
          {onCancel && (
            <button
              onClick={() => onCancel(medication.id)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-800 transition-colors"
            >
              Discontinue
            </button>
          )}
        </div>
      )}
    </div>
  )
}

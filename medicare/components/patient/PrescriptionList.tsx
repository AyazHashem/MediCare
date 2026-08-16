"use client"

import React, { useState } from "react"
import { Prescription } from "@/types"
import { formatDate } from "@/lib/utils"
import { FileText, Stethoscope, Calendar, ChevronDown, ChevronUp, Sparkles } from "lucide-react"

interface PrescriptionListProps {
  prescriptions: Prescription[]
}

export function PrescriptionList({ prescriptions }: PrescriptionListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  if (!prescriptions || prescriptions.length === 0) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
        <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-60" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          No prescription records
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Scanned and doctor-issued prescriptions will appear here.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {prescriptions.map((rx) => {
        const isExpanded = expandedId === rx.id
        return (
          <div
            key={rx.id}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm transition-all"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                      Prescription Record
                    </h4>
                    {rx.rawText && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-600 dark:text-purple-400">
                        <Sparkles className="w-3 h-3" /> OCR Extracted
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {formatDate(rx.issuedAt)}
                    </span>
                    {rx.doctor && (
                      <span className="flex items-center gap-1">
                        <Stethoscope className="w-3.5 h-3.5" /> Dr. {rx.doctor.firstName}{" "}
                        {rx.doctor.lastName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {rx.rawText && (
                <button
                  onClick={() => setExpandedId(isExpanded ? null : rx.id)}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 transition-colors"
                >
                  {isExpanded ? "Hide Text" : "View OCR Text"}
                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            {rx.notes && (
              <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                {rx.notes}
              </p>
            )}

            {isExpanded && rx.rawText && (
              <div className="mt-3 p-3 rounded-xl bg-slate-950 text-slate-300 font-mono text-xs overflow-x-auto border border-slate-800 animate-in fade-in duration-150">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Raw Optical Recognition Output:
                </p>
                <pre className="whitespace-pre-wrap">{rx.rawText}</pre>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

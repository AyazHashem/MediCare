"use client"

import React, { useState } from "react"
import { MedicalReport } from "@/types"
import { ReportTypeBadge } from "@/components/common/Badge"
import { formatDate } from "@/lib/utils"
import { FileSpreadsheet, Calendar, Plus, Download, ExternalLink } from "lucide-react"

interface ReportViewerProps {
  reports: MedicalReport[]
  isDoctorView?: boolean
  onAddReport?: () => void
}

export function ReportViewer({
  reports,
  isDoctorView = false,
  onAddReport,
}: ReportViewerProps) {
  if (!reports || reports.length === 0) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
        <FileSpreadsheet className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-60" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          No diagnostic reports
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Lab results, imaging scans, and consultation summaries will appear here.
        </p>
        {isDoctorView && onAddReport && (
          <button
            onClick={onAddReport}
            className="mt-4 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white inline-flex items-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Report
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {isDoctorView && onAddReport && (
        <div className="flex justify-end">
          <button
            onClick={onAddReport}
            className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-teal-600 hover:bg-teal-500 text-white inline-flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" /> Add Diagnostic Report
          </button>
        </div>
      )}

      {reports.map((report) => (
        <div
          key={report.id}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-teal-500/30 transition-all"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                    {report.title}
                  </h4>
                  <ReportTypeBadge type={report.type} />
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Reported on {formatDate(report.reportedAt)}</span>
                </div>
              </div>
            </div>

            {report.fileUrl && (
              <a
                href={report.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-xl text-slate-500 hover:text-teal-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="View document"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          {report.notes && (
            <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
              {report.notes}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

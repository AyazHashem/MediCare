import React from "react"
import { getStatusBadgeStyles, getReportTypeBadgeStyles } from "@/lib/utils"

interface StatusBadgeProps {
  status: "ACTIVE" | "COMPLETED" | "CANCELLED" | string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles = getStatusBadgeStyles(status)
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
          status === "ACTIVE"
            ? "bg-emerald-500 animate-pulse"
            : status === "COMPLETED"
            ? "bg-sky-500"
            : "bg-rose-500"
        }`}
      />
      {status}
    </span>
  )
}

interface ReportTypeBadgeProps {
  type: string
}

export function ReportTypeBadge({ type }: ReportTypeBadgeProps) {
  const styles = getReportTypeBadgeStyles(type)
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles}`}
    >
      {type}
    </span>
  )
}

export function AllergyBadge({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-600 border border-rose-500/20 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30">
      <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
      {name}
    </span>
  )
}

export function BloodGroupBadge({ group }: { group: string }) {
  return (
    <span className="inline-flex items-center justify-center font-bold px-3 py-1 rounded-lg text-xs bg-red-600 text-white shadow-sm shadow-red-500/20 tracking-wider">
      {group}
    </span>
  )
}

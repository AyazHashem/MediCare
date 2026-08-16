"use client"

import React, { useState } from "react"
import { Medication } from "@/types"
import { MedicationCard } from "./MedicationCard"
import { Search, Pill, Plus } from "lucide-react"

interface MedicationListProps {
  medications: Medication[]
  isDoctorView?: boolean
  onEdit?: (med: Medication) => void
  onCancel?: (medId: string) => void
  onAddMedication?: () => void
}

export function MedicationList({
  medications,
  isDoctorView = false,
  onEdit,
  onCancel,
  onAddMedication,
}: MedicationListProps) {
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "COMPLETED" | "CANCELLED">("ACTIVE")
  const [search, setSearch] = useState("")

  const filteredMeds = medications.filter((med) => {
    const matchesFilter = filter === "ALL" || med.status === filter
    const matchesSearch =
      med.name.toLowerCase().includes(search.toLowerCase()) ||
      med.dosage.toLowerCase().includes(search.toLowerCase()) ||
      (med.doctor &&
        `${med.doctor.firstName} ${med.doctor.lastName}`
          .toLowerCase()
          .includes(search.toLowerCase()))
    return matchesFilter && matchesSearch
  })

  return (
    <div className="space-y-4">
      {/* Header controls: Search & Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 self-start">
          {(["ACTIVE", "ALL", "COMPLETED", "CANCELLED"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                filter === tab
                  ? "bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              {tab === "ACTIVE"
                ? "Active Medications"
                : tab === "ALL"
                ? "All Records"
                : tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search medication or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>

          {isDoctorView && onAddMedication && (
            <button
              onClick={onAddMedication}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-sm flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" /> Prescribe
            </button>
          )}
        </div>
      </div>

      {/* Grid of Medication Cards */}
      {filteredMeds.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMeds.map((med) => (
            <MedicationCard
              key={med.id}
              medication={med}
              isDoctorView={isDoctorView}
              onEdit={onEdit}
              onCancel={onCancel}
            />
          ))}
        </div>
      ) : (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto mb-3">
            <Pill className="w-6 h-6" />
          </div>
          <h4 className="font-semibold text-slate-900 dark:text-white text-base">
            No medications found
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            {search
              ? "No medication matching your query was found in this category."
              : `There are currently no ${filter.toLowerCase()} medication records.`}
          </p>
        </div>
      )}
    </div>
  )
}

"use client"

import React, { useState, useMemo } from "react"
import { Patient } from "@/types"
import { PatientCard } from "./PatientCard"
import { Search, Users, SlidersHorizontal, LayoutGrid, LayoutList } from "lucide-react"

interface PatientListProps {
  patients: Patient[]
  onPrescribe?: (patient: Patient) => void
}

type SortField = "name" | "dob" | "recent"

export function PatientList({ patients, onPrescribe }: PatientListProps) {
  const [search, setSearch] = useState("")
  const [sortBy, setSortBy] = useState<SortField>("name")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  const filteredAndSorted = useMemo(() => {
    let result = patients.filter((p) => {
      const fullName = `${p.firstName} ${p.lastName}`.toLowerCase()
      const email = p.user?.email?.toLowerCase() || ""
      const phone = p.phoneNumber || ""
      const q = search.toLowerCase()
      return fullName.includes(q) || email.includes(q) || phone.includes(q)
    })

    result.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return `${a.firstName} ${a.lastName}`.localeCompare(
            `${b.firstName} ${b.lastName}`
          )
        case "dob":
          return (
            new Date(a.dateOfBirth).getTime() -
            new Date(b.dateOfBirth).getTime()
          )
        case "recent":
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          )
        default:
          return 0
      }
    })

    return result
  }, [patients, search, sortBy])

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search patients by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
          />
        </div>

        {/* Toolbar Right: Sort + View Toggle */}
        <div className="flex items-center gap-2">
          {/* Sort Selector */}
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortField)}
              className="text-xs font-medium text-slate-700 dark:text-slate-300 bg-transparent outline-none cursor-pointer"
            >
              <option value="name">Sort: Name A-Z</option>
              <option value="dob">Sort: Age (Youngest)</option>
              <option value="recent">Sort: Most Recent</option>
            </select>
          </div>

          {/* View Toggle */}
          <div className="flex rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 transition-colors ${
                viewMode === "grid"
                  ? "bg-teal-600 text-white"
                  : "bg-white dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 transition-colors ${
                viewMode === "list"
                  ? "bg-teal-600 text-white"
                  : "bg-white dark:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              }`}
            >
              <LayoutList className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Showing {filteredAndSorted.length} of {patients.length} patients
      </p>

      {/* Patient Cards */}
      {filteredAndSorted.length > 0 ? (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              : "flex flex-col gap-3"
          }
        >
          {filteredAndSorted.map((patient) => (
            <PatientCard
              key={patient.id}
              patient={patient}
              onPrescribe={onPrescribe}
              compact={viewMode === "list"}
            />
          ))}
        </div>
      ) : (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800">
          <Users className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-60" />
          <h4 className="font-semibold text-slate-900 dark:text-white text-base">
            No patients found
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {search
              ? "No patient matched your search criteria. Try adjusting your query."
              : "No patient records are currently assigned to your clinical workspace."}
          </p>
        </div>
      )}
    </div>
  )
}

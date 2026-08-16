"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Patient } from "@/types"
import { BloodGroupBadge, AllergyBadge } from "@/components/common/Badge"
import { formatDate, calculateAge } from "@/lib/utils"
import { Search, User, Phone, MapPin, Pill, ArrowRight, ShieldAlert } from "lucide-react"

interface DoctorPatientListProps {
  patients: Patient[]
  onPrescribe?: (patient: Patient) => void
  onOpenQR?: (patientId: string) => void
}

export function DoctorPatientList({
  patients,
  onPrescribe,
  onOpenQR,
}: DoctorPatientListProps) {
  const [search, setSearch] = useState("")

  const filteredPatients = patients.filter((p) => {
    const fullName = `${p.firstName} ${p.lastName}`.toLowerCase()
    const email = p.user?.email?.toLowerCase() || ""
    const phone = p.phoneNumber || ""
    const q = search.toLowerCase()
    return fullName.includes(q) || email.includes(q) || phone.includes(q)
  })

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search by patient name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/40"
        />
      </div>

      {/* Grid of Patient Roster Cards */}
      {filteredPatients.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPatients.map((patient) => {
            const profile = patient.medicalProfile
            return (
              <div
                key={patient.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-teal-500/40 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar: Name + Blood Group */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-teal-500/20 to-emerald-500/20 text-teal-700 dark:text-teal-300 font-bold text-base flex items-center justify-center border border-teal-500/20">
                        {patient.firstName[0]}
                        {patient.lastName[0]}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight">
                          {patient.firstName} {patient.lastName}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {calculateAge(patient.dateOfBirth)} • DOB: {formatDate(patient.dateOfBirth)}
                        </p>
                      </div>
                    </div>

                    {profile?.bloodGroup && (
                      <BloodGroupBadge group={profile.bloodGroup} />
                    )}
                  </div>

                  {/* Contact Details */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    {patient.user?.email && (
                      <p className="truncate text-[11px] text-slate-500">
                        {patient.user.email}
                      </p>
                    )}
                    {patient.phoneNumber && (
                      <p className="flex items-center gap-1.5 text-[11px]">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {patient.phoneNumber}
                      </p>
                    )}
                    {patient.address && (
                      <p className="flex items-center gap-1.5 text-[11px] truncate">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {patient.address}
                      </p>
                    )}
                  </div>

                  {/* Allergies Highlight */}
                  {profile?.allergies && profile.allergies.length > 0 && (
                    <div className="mt-3">
                      <p className="text-[10px] uppercase font-bold text-rose-500 tracking-wider mb-1 flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" /> Allergies
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {profile.allergies.slice(0, 3).map((all, i) => (
                          <AllergyBadge key={i} name={all} />
                        ))}
                        {profile.allergies.length > 3 && (
                          <span className="text-[10px] text-slate-400 self-center">
                            +{profile.allergies.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions Bottom Bar */}
                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  {onPrescribe && (
                    <button
                      onClick={() => onPrescribe(patient)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 transition-colors"
                    >
                      Prescribe Rx
                    </button>
                  )}

                  <Link
                    href={`/patient/${patient.id}`}
                    className="ml-auto px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity flex items-center gap-1"
                  >
                    Clinical Chart <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800">
          <User className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-60" />
          <h4 className="font-semibold text-slate-900 dark:text-white text-base">
            No patients found
          </h4>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {search
              ? "No patient matched your search criteria."
              : "No patient records are currently assigned to your clinical workspace."}
          </p>
        </div>
      )}
    </div>
  )
}

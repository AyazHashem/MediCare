"use client"

import React from "react"
import Link from "next/link"
import { Patient } from "@/types"
import { BloodGroupBadge, AllergyBadge } from "@/components/common/Badge"
import { formatDate, calculateAge } from "@/lib/utils"
import {
  Phone,
  MapPin,
  ArrowRight,
  ShieldAlert,
  Pill,
  Mail,
  Calendar,
} from "lucide-react"

interface PatientCardProps {
  patient: Patient
  onPrescribe?: (patient: Patient) => void
  compact?: boolean
}

export function PatientCard({ patient, onPrescribe, compact = false }: PatientCardProps) {
  const profile = patient.medicalProfile
  const activeMedsCount =
    patient.prescriptions?.length || 0

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-teal-500/40 transition-all duration-300 flex flex-col justify-between group ${
        compact ? "p-4" : "p-5"
      }`}
    >
      <div>
        {/* Top Bar: Avatar + Name + Blood Group */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-teal-500/20 to-emerald-500/20 text-teal-700 dark:text-teal-300 font-bold text-base flex items-center justify-center border border-teal-500/20 group-hover:scale-105 transition-transform">
              {patient.firstName[0]}
              {patient.lastName[0]}
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-tight truncate">
                {patient.firstName} {patient.lastName}
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                <Calendar className="w-3 h-3 shrink-0" />
                <span>{calculateAge(patient.dateOfBirth)}</span>
                <span className="text-slate-300 dark:text-slate-600">•</span>
                <span>DOB: {formatDate(patient.dateOfBirth)}</span>
              </p>
            </div>
          </div>

          {profile?.bloodGroup && (
            <BloodGroupBadge group={profile.bloodGroup} />
          )}
        </div>

        {/* Contact Details */}
        {!compact && (
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
            {patient.user?.email && (
              <p className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
                <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                {patient.user.email}
              </p>
            )}
            {patient.phoneNumber && (
              <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                {patient.phoneNumber}
              </p>
            )}
            {patient.address && (
              <p className="flex items-center gap-1.5 text-[11px] text-slate-500 truncate">
                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                {patient.address}
              </p>
            )}
          </div>
        )}

        {/* Allergies Highlight */}
        {profile?.allergies && profile.allergies.length > 0 && (
          <div className="mt-3">
            <p className="text-[10px] uppercase font-bold text-rose-500 tracking-wider mb-1.5 flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" /> Allergies
            </p>
            <div className="flex flex-wrap gap-1">
              {profile.allergies.slice(0, 3).map((allergy, i) => (
                <AllergyBadge key={i} name={allergy} />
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
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40 border border-teal-200 dark:border-teal-800/60 transition-colors flex items-center gap-1.5"
          >
            <Pill className="w-3 h-3" /> Prescribe
          </button>
        )}

        <Link
          href={`/patient/${patient.id}`}
          className="ml-auto px-3.5 py-1.5 rounded-lg text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-opacity flex items-center gap-1 group-hover:shadow-md"
        >
          Clinical Chart <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  )
}

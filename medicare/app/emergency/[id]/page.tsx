"use client"

import React, { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { EmergencyPayload } from "@/types"
import {
  ShieldAlert,
  HeartPulse,
  Phone,
  Calendar,
  Pill,
  Printer,
  AlertTriangle,
  User,
  Activity,
  CheckCircle2,
  Loader2,
} from "lucide-react"

export default function EmergencyPublicPage() {
  const params = useParams()
  const patientId = params?.id as string

  const [data, setData] = useState<EmergencyPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchEmergencyData() {
      if (!patientId) return
      try {
        const res = await fetch(`/api/emergency/${patientId}`)
        if (!res.ok) {
          throw new Error("Emergency profile not found or unavailable")
        }
        const json = await res.json()
        setData(json)
      } catch (err: any) {
        setError(err.message || "Failed to load emergency record")
      } finally {
        setLoading(false)
      }
    }
    fetchEmergencyData()
  }, [patientId])

  const calculateAge = (dob: Date | string) => {
    if (!dob) return ""
    const birth = new Date(dob)
    const diff = Date.now() - birth.getTime()
    const age = new Date(diff)
    return Math.abs(age.getUTCFullYear() - 1970)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-white text-center">
        <Loader2 className="w-10 h-10 animate-spin text-rose-500 mb-4" />
        <h2 className="text-xl font-bold">Accessing Emergency Medical Record...</h2>
        <p className="text-xs text-slate-400 mt-1">Decrypting life-critical health information</p>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-white text-center">
        <ShieldAlert className="w-16 h-16 text-rose-500 mb-4" />
        <h2 className="text-2xl font-bold">Emergency Record Unavailable</h2>
        <p className="text-sm text-slate-400 mt-2 max-w-md">
          {error || "The requested emergency QR link is invalid or has expired."}
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 selection:bg-rose-500 selection:text-white">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Emergency Header Bar */}
        <div className="p-6 rounded-3xl bg-gradient-to-r from-red-950 via-rose-900 to-red-900 border-2 border-red-500 shadow-2xl text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white text-red-600 flex items-center justify-center font-extrabold shadow-lg shrink-0 animate-pulse">
              <ShieldAlert className="w-8 h-8 text-red-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-white text-red-700">
                  CRITICAL EMERGENCY PASS
                </span>
                <span className="text-xs opacity-80">Zero-Auth Public Access</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight mt-1">
                {data.name}
              </h1>
              <p className="text-xs text-red-200 mt-0.5 flex items-center gap-2">
                <span>Born: {new Date(data.dateOfBirth).toLocaleDateString()}</span>
                <span>•</span>
                <span>Age: {calculateAge(data.dateOfBirth)} yrs</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 no-print">
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-white text-red-900 hover:bg-red-50 shadow-md flex items-center gap-2 transition-transform hover:scale-105"
            >
              <Printer className="w-4 h-4" /> Print Emergency Sheet
            </button>
          </div>
        </div>

        {/* Big Vitals Bar: Blood Group & Emergency Contacts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Blood Group Box */}
          <div className="p-6 rounded-3xl bg-slate-900 border-2 border-red-600/60 shadow-xl flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Blood Type
              </span>
              <p className="text-3xl font-black text-white mt-1">
                {data.bloodGroup || "Unknown"}
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-red-600/20 border border-red-500/40 text-red-400 font-extrabold text-2xl flex items-center justify-center">
              {data.bloodGroup || "?"}
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-teal-400" /> Primary Emergency Contact
              </span>
              <p className="text-lg font-bold text-white mt-1">
                {data.emergencyContact || "No contact specified"}
              </p>
              {data.emergencyPhone && (
                <p className="text-xs text-slate-400 mt-0.5">{data.emergencyPhone}</p>
              )}
            </div>

            {data.emergencyPhone && (
              <a
                href={`tel:${data.emergencyPhone}`}
                className="px-5 py-3 rounded-2xl text-xs font-extrabold bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/25 flex items-center justify-center gap-2 transition-transform hover:scale-105 shrink-0"
              >
                <Phone className="w-4 h-4" /> Tap to Call Contact
              </a>
            )}
          </div>
        </div>

        {/* Severe Allergies Warning Box */}
        <div className="p-6 rounded-3xl bg-red-950/40 border-2 border-red-500/80 shadow-2xl">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-400 animate-bounce" />
            <h2 className="text-base font-extrabold text-red-300 uppercase tracking-wide">
              Documented Severe Allergies & Adverse Reactions
            </h2>
          </div>

          {data.allergies && data.allergies.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {data.allergies.map((allergy, i) => (
                <span
                  key={i}
                  className="px-4 py-2 rounded-xl text-sm font-extrabold bg-red-600 text-white shadow-md flex items-center gap-2 tracking-wide"
                >
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  {allergy}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic">
              No documented drug or food allergies on medical file.
            </p>
          )}
        </div>

        {/* Chronic Conditions & Hereditary Diseases */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4" /> Chronic Medical Conditions
            </h3>
            {data.chronicConditions && data.chronicConditions.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {data.chronicConditions.map((cond, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20"
                  >
                    {cond}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">None documented.</p>
            )}
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-purple-400" /> Hereditary & Genetic Factors
            </h3>
            {data.hereditaryDiseases && data.hereditaryDiseases.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {data.hereditaryDiseases.map((dis, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/20"
                  >
                    {dis}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic">None documented.</p>
            )}
          </div>
        </div>

        {/* Active Medications Roster */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800">
          <h3 className="text-sm font-extrabold text-white mb-4 flex items-center gap-2">
            <Pill className="w-5 h-5 text-teal-400" /> Active Medications in Course ({data.activeMedications.length})
          </h3>

          {data.activeMedications && data.activeMedications.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {data.activeMedications.map((med, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-bold text-sm text-white">{med.name}</h4>
                      <span className="text-xs font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-md border border-teal-500/20">
                        {med.dosage}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Schedule: <strong className="text-slate-200">{med.frequency}</strong>
                    </p>
                    {med.instructions && (
                      <p className="text-[11px] text-slate-500 mt-1 italic">
                        &quot;{med.instructions}&quot;
                      </p>
                    )}
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 flex justify-between">
                    <span>Prescribed by: {med.prescribedBy} ({med.specialty})</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">
              No active prescription medications on file.
            </p>
          )}
        </div>

        {/* Footer Audit Notice */}
        <div className="text-center text-[10px] text-slate-500 pt-4 pb-8">
          <p>
            MediCore Emergency Dispatch Services • Verified Digital Health Record • Zero-Auth Medical Token
          </p>
        </div>
      </div>
    </div>
  )
}

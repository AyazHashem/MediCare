"use client"

import React, { useState } from "react"
import { Medication } from "@/types"
import { formatDate } from "@/lib/utils"
import { Pill, Clock, Sun, Sunrise, Sunset, Moon, CheckCircle2, Stethoscope, AlertCircle } from "lucide-react"

interface DayMedicationDetailProps {
  dateString: string
  medications: Medication[]
}

export function DayMedicationDetail({
  dateString,
  medications,
}: DayMedicationDetailProps) {
  const [takenMap, setTakenMap] = useState<Record<string, boolean>>({})

  const toggleTaken = (id: string) => {
    setTakenMap((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const dateObj = new Date(`${dateString}T00:00:00`)
  const formattedHeader = dateObj.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })

  // Heuristic grouping by time of day
  const morningMeds = medications.filter(
    (m) =>
      /morning|1-0-0|1-1-1|1-0-1|daily|od|bid|tid/i.test(m.frequency) ||
      !m.frequency
  )
  const afternoonMeds = medications.filter((m) =>
    /afternoon|noon|1-1-1|tid|qid|four/i.test(m.frequency)
  )
  const eveningMeds = medications.filter((m) =>
    /evening|night|bedtime|0-0-1|1-0-1|1-1-1|bid|tid/i.test(m.frequency)
  )

  const slots = [
    {
      name: "Morning Dose (8:00 AM - 10:00 AM)",
      icon: Sunrise,
      color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
      meds: morningMeds,
    },
    {
      name: "Afternoon Dose (1:00 PM - 2:30 PM)",
      icon: Sun,
      color: "text-sky-500 bg-sky-500/10 border-sky-500/20",
      meds: afternoonMeds,
    },
    {
      name: "Evening & Bedtime (7:00 PM - 10:00 PM)",
      icon: Moon,
      color: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
      meds: eveningMeds,
    },
  ]

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-5">
      {/* Date Header */}
      <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
        <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
          Daily Dosage Breakdown
        </span>
        <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">
          {formattedHeader}
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          {medications.length} active prescription regimens scheduled
        </p>
      </div>

      {medications.length === 0 ? (
        <div className="py-12 text-center text-slate-400">
          <Pill className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            No medication doses on this date
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {slots.map((slot) => {
            if (slot.meds.length === 0) return null
            const SlotIcon = slot.icon
            return (
              <div key={slot.name} className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  <div className={`p-1.5 rounded-lg border ${slot.color}`}>
                    <SlotIcon className="w-3.5 h-3.5" />
                  </div>
                  <span>{slot.name}</span>
                </div>

                <div className="space-y-2 pl-6">
                  {slot.meds.map((med) => {
                    const key = `${dateString}-${med.id}-${slot.name}`
                    const isTaken = !!takenMap[key]
                    return (
                      <div
                        key={med.id}
                        onClick={() => toggleTaken(key)}
                        className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                          isTaken
                            ? "bg-emerald-500/5 border-emerald-500/30 text-emerald-950 dark:text-emerald-200"
                            : "bg-slate-50 dark:bg-slate-950/60 border-slate-200/80 dark:border-slate-800 hover:border-teal-500/40"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div
                            className={`w-5 h-5 rounded-md border mt-0.5 flex items-center justify-center transition-colors ${
                              isTaken
                                ? "bg-emerald-500 border-emerald-500 text-white"
                                : "border-slate-300 dark:border-slate-700"
                            }`}
                          >
                            {isTaken && <CheckCircle2 className="w-3.5 h-3.5" />}
                          </div>
                          <div>
                            <p
                              className={`text-xs font-bold ${
                                isTaken ? "line-through opacity-70" : "text-slate-900 dark:text-white"
                              }`}
                            >
                              {med.name} —{" "}
                              <span className="text-teal-600 dark:text-teal-400 font-semibold">
                                {med.dosage}
                              </span>
                            </p>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {med.frequency}
                            </p>
                            {med.instructions && (
                              <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                                <AlertCircle className="w-3 h-3 text-teal-500 shrink-0" />
                                {med.instructions}
                              </p>
                            )}
                          </div>
                        </div>

                        {med.doctor && (
                          <span className="text-[10px] text-slate-400 shrink-0">
                            Dr. {med.doctor.firstName}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

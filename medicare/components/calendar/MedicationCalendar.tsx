"use client"

import React, { useState } from "react"
import { useCalendar } from "@/hooks/useCalendar"
import { CalendarGrid } from "./CalendarGrid"
import { DayMedicationDetail } from "./DayMedicationDetail"
import { CalendarDays, Pill, Loader2, Info } from "lucide-react"

interface MedicationCalendarProps {
  initialDate?: Date
  showTitle?: boolean
}

export function MedicationCalendar({
  initialDate = new Date(),
  showTitle = true,
}: MedicationCalendarProps) {
  const [currentDate, setCurrentDate] = useState(initialDate)
  const todayStr = new Date().toISOString().split("T")[0]
  const [selectedDateString, setSelectedDateString] = useState(todayStr)

  // Compute "YYYY-MM"
  const year = currentDate.getFullYear()
  const month = String(currentDate.getMonth() + 1).padStart(2, "0")
  const monthString = `${year}-${month}`

  const { data: calendarData = {}, isLoading } = useCalendar(monthString)

  const selectedDayMeds = calendarData[selectedDateString] || []

  return (
    <div className="space-y-6">
      {showTitle && (
        <div className="p-6 rounded-3xl bg-gradient-to-r from-teal-950 via-slate-900 to-slate-950 border border-teal-800/40 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center">
              <CalendarDays className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Medication Adherence Calendar
              </h2>
              <p className="text-xs text-teal-300/80 mt-0.5">
                Comprehensive schedule of all active medication regimens and administration timings.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
            <Info className="w-4 h-4 text-teal-400 shrink-0" />
            <span>Click any day to view timed dose schedules</span>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
          <p className="text-sm font-medium">Fetching medication schedule...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2">
            <CalendarGrid
              currentDate={currentDate}
              onMonthChange={setCurrentDate}
              calendarData={calendarData}
              selectedDateString={selectedDateString}
              onSelectDate={setSelectedDateString}
            />
          </div>

          <div className="lg:col-span-1 sticky top-20">
            <DayMedicationDetail
              dateString={selectedDateString}
              medications={selectedDayMeds}
            />
          </div>
        </div>
      )}
    </div>
  )
}

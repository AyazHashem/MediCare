"use client"

import React from "react"
import { CalendarResponse, Medication } from "@/types"
import { ChevronLeft, ChevronRight, Pill } from "lucide-react"

interface CalendarGridProps {
  currentDate: Date
  onMonthChange: (newDate: Date) => void
  calendarData?: CalendarResponse
  selectedDateString: string
  onSelectDate: (dateStr: string) => void
}

export function CalendarGrid({
  currentDate,
  onMonthChange,
  calendarData = {},
  selectedDateString,
  onSelectDate,
}: CalendarGridProps) {
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  // First day of current month & total days
  const firstDayIndex = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const prevMonth = () => {
    onMonthChange(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    onMonthChange(new Date(year, month + 1, 1))
  }

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  // Build grid slots
  const days = []
  for (let i = 0; i < firstDayIndex; i++) {
    days.push(null)
  }
  for (let d = 1; d <= daysInMonth; d++) {
    days.push(d)
  }

  return (
    <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
      {/* Month Navigator Header */}
      <div className="flex items-center justify-between pb-5 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {monthNames[month]} {year}
          </h3>
          <p className="text-xs text-slate-500">Daily medication schedule & adherence grid</p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60">
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => onMonthChange(new Date())}
            className="px-2.5 py-1 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            Today
          </button>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Days of Week Row */}
      <div className="grid grid-cols-7 gap-1.5 text-center my-3">
        {daysOfWeek.map((day, idx) => (
          <span
            key={day}
            className={`text-[11px] font-bold uppercase tracking-wider py-1 ${
              idx === 0 || idx === 6 ? "text-rose-400/80" : "text-slate-400"
            }`}
          >
            {day}
          </span>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {days.map((dayNumber, i) => {
          if (!dayNumber) {
            return (
              <div
                key={`empty-${i}`}
                className="h-20 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 border border-transparent opacity-30"
              />
            )
          }

          const formattedDay = String(dayNumber).padStart(2, "0")
          const formattedMonth = String(month + 1).padStart(2, "0")
          const dateKey = `${year}-${formattedMonth}-${formattedDay}`

          const medsForDay: Medication[] = calendarData[dateKey] || []
          const isSelected = selectedDateString === dateKey
          const isToday =
            new Date().toISOString().split("T")[0] === dateKey

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => onSelectDate(dateKey)}
              className={`h-20 p-2 rounded-2xl text-left border flex flex-col justify-between transition-all duration-150 relative ${
                isSelected
                  ? "border-teal-500 bg-teal-500/10 dark:bg-teal-950/40 shadow-md ring-2 ring-teal-500/40"
                  : isToday
                  ? "border-teal-400 bg-teal-50/30 dark:bg-teal-950/20"
                  : "border-slate-100 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/30 dark:bg-slate-900/40"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-xs font-bold ${
                    isToday
                      ? "w-6 h-6 rounded-full bg-teal-600 text-white flex items-center justify-center text-[11px]"
                      : isSelected
                      ? "text-teal-600 dark:text-teal-300 font-extrabold"
                      : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {dayNumber}
                </span>

                {medsForDay.length > 0 && (
                  <span className="text-[10px] font-bold text-teal-700 dark:text-teal-300 bg-teal-500/15 px-1.5 py-0.2 rounded-md">
                    {medsForDay.length}
                  </span>
                )}
              </div>

              {medsForDay.length > 0 ? (
                <div className="w-full space-y-0.5 overflow-hidden">
                  <div className="text-[10px] font-semibold text-teal-800 dark:text-teal-200 truncate bg-white/70 dark:bg-slate-800/70 px-1 py-0.5 rounded border border-teal-500/10 flex items-center gap-1">
                    <Pill className="w-2.5 h-2.5 text-teal-500 shrink-0" />
                    <span className="truncate">{medsForDay[0].name}</span>
                  </div>
                  {medsForDay.length > 1 && (
                    <span className="text-[9px] text-slate-400 block truncate pl-1">
                      +{medsForDay.length - 1} more
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[9px] text-slate-400/40 italic">No meds</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

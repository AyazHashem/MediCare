"use client"

import { useQuery } from "@tanstack/react-query"
import type { CalendarEntry } from "@/types"

// month: "YYYY-MM"
export function useCalendar(month: string) {
  return useQuery<CalendarEntry>({
    queryKey: ["calendar", month],
    queryFn: async () => {
      const res = await fetch(`/api/calendar?month=${month}`)
      if (!res.ok) throw new Error("Failed to load calendar")
      return res.json()
    },
  })
}

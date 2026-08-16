import { useQuery } from "@tanstack/react-query"
import { CalendarResponse } from "@/types"

export function useCalendar(monthString: string) {
  return useQuery<CalendarResponse>({
    queryKey: ["calendar", monthString],
    queryFn: async () => {
      const res = await fetch(`/api/calendar?month=${monthString}`)
      if (!res.ok) {
        const error = await res.json().catch(() => ({}))
        throw new Error(error.error || "Failed to fetch calendar data")
      }
      return res.json()
    },
    enabled: !!monthString,
  })
}

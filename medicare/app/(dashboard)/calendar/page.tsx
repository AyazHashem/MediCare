"use client"

import ChevronLeftIcon from "@mui/icons-material/ChevronLeft"
import ChevronRightIcon from "@mui/icons-material/ChevronRight"
import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import CircularProgress from "@mui/material/CircularProgress"
import IconButton from "@mui/material/IconButton"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import { useState } from "react"
import { MedicationCalendar } from "@/components/calendar/MedicationCalendar"
import { useCalendar } from "@/hooks/useCalendar"

function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
}

function shiftMonth(month: string, delta: number): string {
  const [year, monthNum] = month.split("-").map(Number)
  const date = new Date(year, monthNum - 1 + delta, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
}

const MONTH_FORMATTER = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" })

export default function CalendarPage() {
  const [month, setMonth] = useState(currentMonth())
  const { data: entries, isLoading, error } = useCalendar(month)

  const [year, monthNum] = month.split("-").map(Number)
  const label = MONTH_FORMATTER.format(new Date(year, monthNum - 1, 1))

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>
        Medication calendar
      </Typography>

      <Paper variant="outlined" sx={{ p: 3, maxWidth: 560 }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <IconButton onClick={() => setMonth((m) => shiftMonth(m, -1))} aria-label="Previous month">
            <ChevronLeftIcon />
          </IconButton>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {label}
          </Typography>
          <IconButton onClick={() => setMonth((m) => shiftMonth(m, 1))} aria-label="Next month">
            <ChevronRightIcon />
          </IconButton>
        </Box>

        {isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">Couldn&rsquo;t load the calendar for this month.</Alert>
        ) : (
          <MedicationCalendar month={month} entries={entries ?? {}} />
        )}
      </Paper>
    </Box>
  )
}

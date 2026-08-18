import Badge from "@mui/material/Badge"
import Box from "@mui/material/Box"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import type { CalendarEntry } from "@/types"

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

/** Returns a grid of week rows, each 7 cells, using YYYY-MM-DD date keys or
 * null for the leading/trailing blanks needed to align the 1st onto its
 * correct weekday column. */
export function buildMonthGrid(month: string): (string | null)[][] {
  const [year, monthNum] = month.split("-").map(Number)
  const firstDay = new Date(year, monthNum - 1, 1)
  const daysInMonth = new Date(year, monthNum, 0).getDate()
  const startWeekday = firstDay.getDay()

  const cells: (string | null)[] = Array(startWeekday).fill(null)
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(`${year}-${String(monthNum).padStart(2, "0")}-${String(day).padStart(2, "0")}`)
  }
  while (cells.length % 7 !== 0) cells.push(null)

  const grid: (string | null)[][] = []
  for (let i = 0; i < cells.length; i += 7) {
    grid.push(cells.slice(i, i + 7))
  }
  return grid
}

interface MedicationCalendarProps {
  month: string
  entries: CalendarEntry
}

export function MedicationCalendar({ month, entries }: MedicationCalendarProps) {
  const grid = buildMonthGrid(month)
  const today = new Date().toISOString().slice(0, 10)

  return (
    <Box>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 0.5, mb: 0.5 }}>
        {WEEKDAY_LABELS.map((label) => (
          <Typography
            key={label}
            variant="caption"
            color="text.secondary"
            sx={{ textAlign: "center", fontWeight: 700 }}
          >
            {label}
          </Typography>
        ))}
      </Box>
      {grid.map((week, i) => (
        <Box key={i} sx={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 0.5, mb: 0.5 }}>
          {week.map((date, j) => {
            const meds = date ? (entries[date] ?? []) : []
            return (
              <Paper
                key={j}
                variant="outlined"
                sx={{
                  aspectRatio: "1",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor: date === today ? "primary.main" : "background.paper",
                  color: date === today ? "primary.contrastText" : "text.primary",
                  visibility: date ? "visible" : "hidden",
                }}
              >
                {date && (
                  <>
                    <Typography variant="body2">{Number(date.slice(-2))}</Typography>
                    {meds.length > 0 && (
                      <Badge
                        badgeContent={meds.length}
                        color={date === today ? "secondary" : "primary"}
                        sx={{ mt: 0.5 }}
                      />
                    )}
                  </>
                )}
              </Paper>
            )
          })}
        </Box>
      ))}
    </Box>
  )
}

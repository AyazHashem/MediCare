import { describe, expect, it } from "vitest"
import { buildMonthGrid } from "./MedicationCalendar"

describe("buildMonthGrid", () => {
  it("returns exactly one row of 7 leading/trailing nulls plus the days of the month", () => {
    // January 2026 starts on a Thursday (index 4, Sun=0)
    const grid = buildMonthGrid("2026-01")
    const flat = grid.flat()

    expect(flat.length % 7).toBe(0)
    expect(flat.filter((d) => d !== null)).toHaveLength(31)
    expect(flat.slice(0, 4)).toEqual([null, null, null, null])
    expect(flat[4]).toBe("2026-01-01")
  })

  it("handles a month that starts on Sunday with no leading blanks", () => {
    // March 2026 starts on a Sunday
    const grid = buildMonthGrid("2026-03")
    const flat = grid.flat()
    expect(flat[0]).toBe("2026-03-01")
  })

  it("produces correctly zero-padded date keys through the end of the month", () => {
    const grid = buildMonthGrid("2026-02") // 2026 is not a leap year -> 28 days
    const flat = grid.flat().filter((d): d is string => d !== null)
    expect(flat).toHaveLength(28)
    expect(flat[flat.length - 1]).toBe("2026-02-28")
  })
})

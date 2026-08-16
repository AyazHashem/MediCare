import { describe, expect, it } from "vitest"
import { parseRxText } from "./rxParser"

describe("parseRxText", () => {
  it("parses drug name, dosage, frequency, and duration across multiple lines", () => {
    const raw = "Amoxicillin 500mg\nTake twice daily for 7 days"
    const result = parseRxText(raw)
    expect(result.drugName).toBe("Amoxicillin")
    expect(result.dosage).toBe("500mg")
    expect(result.frequency).toBe("twice daily")
    expect(result.durationDays).toBe(7)
    expect(result.endDate).not.toBeNull()
    expect(result.rawText).toBe(raw)
  })

  it("parses 'once a day' phrasing with a space in the dosage", () => {
    const raw = "Ibuprofen 200 mg\nOnce a day"
    const result = parseRxText(raw)
    expect(result.drugName).toBe("Ibuprofen")
    expect(result.dosage).toBe("200 mg")
    expect(result.frequency).toBe("once daily")
    expect(result.durationDays).toBeNull()
    expect(result.endDate).toBeNull()
  })

  it("parses 'every N hours' phrasing and strips trailing text from the drug name on a single line", () => {
    const raw = "Metformin 500mg every 12 hours for 30 days"
    const result = parseRxText(raw)
    expect(result.drugName).toBe("Metformin")
    expect(result.dosage).toBe("500mg")
    expect(result.frequency).toBe("every 12 hours")
    expect(result.durationDays).toBe(30)
  })

  it("degrades gracefully when nothing recognizable is present", () => {
    const result = parseRxText("illegible scan")
    expect(result.dosage).toBe("")
    expect(result.frequency).toBe("")
    expect(result.durationDays).toBeNull()
    expect(result.drugName).toBe("illegible scan")
  })
})

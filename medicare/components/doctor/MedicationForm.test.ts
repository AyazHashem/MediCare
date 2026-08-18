import { describe, expect, it } from "vitest"
import { validateMedicationForm } from "./MedicationForm"

describe("validateMedicationForm", () => {
  const valid = { name: "Amoxicillin", dosage: "500mg", frequency: "twice daily", startDate: "2026-01-01", endDate: "" }

  it("passes with all required fields present", () => {
    expect(validateMedicationForm(valid)).toEqual({})
  })

  it("flags missing name, dosage, frequency, and startDate", () => {
    const errors = validateMedicationForm({ name: "", dosage: "", frequency: "", startDate: "", endDate: "" })
    expect(errors.name).toBeTruthy()
    expect(errors.dosage).toBeTruthy()
    expect(errors.frequency).toBeTruthy()
    expect(errors.startDate).toBeTruthy()
  })

  it("flags an end date that is before the start date", () => {
    const errors = validateMedicationForm({ ...valid, startDate: "2026-06-01", endDate: "2026-01-01" })
    expect(errors.endDate).toBeTruthy()
  })

  it("allows an empty end date (indefinite course)", () => {
    expect(validateMedicationForm({ ...valid, endDate: "" }).endDate).toBeUndefined()
  })

  it("allows an end date on or after the start date", () => {
    expect(validateMedicationForm({ ...valid, startDate: "2026-01-01", endDate: "2026-01-01" }).endDate).toBeUndefined()
  })
})

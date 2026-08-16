import { describe, expect, it } from "vitest"
import { validateScannerConfirm } from "./ScannerConfirm"

describe("validateScannerConfirm", () => {
  const valid = { patientId: "p1", drugName: "Amoxicillin", dosage: "500mg", frequency: "twice daily", startDate: "2026-01-01" }

  it("passes with a patient selected and all fields present", () => {
    expect(validateScannerConfirm(valid)).toEqual({})
  })

  it("requires a patient to be selected", () => {
    expect(validateScannerConfirm({ ...valid, patientId: "" }).patientId).toBeTruthy()
  })

  it("flags missing drug name, dosage, frequency, and start date", () => {
    const errors = validateScannerConfirm({ patientId: "p1", drugName: "", dosage: "", frequency: "", startDate: "" })
    expect(errors.drugName).toBeTruthy()
    expect(errors.dosage).toBeTruthy()
    expect(errors.frequency).toBeTruthy()
    expect(errors.startDate).toBeTruthy()
  })
})

import { describe, expect, it } from "vitest"
import { filterPatients } from "./PatientList"
import type { PatientWithUser } from "@/types"

function patient(overrides: Partial<PatientWithUser>): PatientWithUser {
  return {
    id: "p1",
    userId: "u1",
    firstName: "Jane",
    lastName: "Doe",
    dateOfBirth: new Date("1990-01-01"),
    phoneNumber: null,
    address: null,
    deactivatedAt: null,
    emergencyToken: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    user: { email: "jane@example.com" },
    ...overrides,
  }
}

describe("filterPatients", () => {
  const patients = [
    patient({ id: "1", firstName: "Jane", lastName: "Doe", user: { email: "jane@example.com" } }),
    patient({ id: "2", firstName: "John", lastName: "Smith", user: { email: "jsmith@example.com" } }),
  ]

  it("returns everyone when the query is empty", () => {
    expect(filterPatients(patients, "")).toHaveLength(2)
  })

  it("matches by first or last name, case-insensitively", () => {
    expect(filterPatients(patients, "jane").map((p) => p.id)).toEqual(["1"])
    expect(filterPatients(patients, "SMITH").map((p) => p.id)).toEqual(["2"])
  })

  it("matches by email", () => {
    expect(filterPatients(patients, "jsmith").map((p) => p.id)).toEqual(["2"])
  })

  it("returns an empty list when nothing matches", () => {
    expect(filterPatients(patients, "nonexistent")).toHaveLength(0)
  })
})

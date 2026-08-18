import { describe, expect, it } from "vitest"
import { getMedicationStats } from "./MedicationList"
import type { MedicationWithDoctor } from "@/types"

function med(overrides: Partial<MedicationWithDoctor>): MedicationWithDoctor {
  return {
    id: "m1",
    patientId: "p1",
    doctorId: "d1",
    name: "Test Drug",
    dosage: "10mg",
    frequency: "once daily",
    instructions: null,
    startDate: new Date(),
    endDate: null,
    status: "ACTIVE",
    fromScan: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    doctor: { firstName: "Jane", lastName: "Doe" },
    ...overrides,
  }
}

describe("getMedicationStats", () => {
  it("counts only ACTIVE medications as active, out of the full total", () => {
    const meds = [
      med({ status: "ACTIVE" }),
      med({ status: "ACTIVE" }),
      med({ status: "COMPLETED" }),
      med({ status: "CANCELLED" }),
    ]

    expect(getMedicationStats(meds)).toMatchObject({ active: 2, total: 4 })
  })

  it("returns zero/zero for an empty list rather than dividing by zero anywhere upstream", () => {
    expect(getMedicationStats([])).toMatchObject({ active: 0, total: 0 })
  })

  it("sorts active medications before completed/cancelled ones", () => {
    const cancelled = med({ id: "c1", status: "CANCELLED" })
    const active = med({ id: "a1", status: "ACTIVE" })
    const completed = med({ id: "co1", status: "COMPLETED" })

    const { sorted } = getMedicationStats([cancelled, completed, active])
    expect(sorted.map((m) => m.id)).toEqual(["a1", "c1", "co1"])
  })
})

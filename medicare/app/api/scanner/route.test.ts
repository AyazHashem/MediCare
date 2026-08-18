import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/lib/auth", () => ({ auth: vi.fn() }))
vi.mock("@/lib/prisma", () => ({
  prisma: {
    doctor: { findUnique: vi.fn() },
    patient: { findUnique: vi.fn() },
    doctorPatient: { findUnique: vi.fn() },
    prescription: { create: vi.fn() },
    medication: { create: vi.fn() },
  },
}))

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { PUT } from "./route"

const mockAuth = auth as unknown as ReturnType<typeof vi.fn>
const mockPrisma = prisma as unknown as {
  doctor: { findUnique: ReturnType<typeof vi.fn> }
  patient: { findUnique: ReturnType<typeof vi.fn> }
  doctorPatient: { findUnique: ReturnType<typeof vi.fn> }
  prescription: { create: ReturnType<typeof vi.fn> }
  medication: { create: ReturnType<typeof vi.fn> }
}

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/scanner", {
    method: "PUT",
    body: JSON.stringify(body),
  })
}

const validParsedData = {
  drugName: "Amoxicillin",
  dosage: "500mg",
  frequency: "twice daily",
  startDate: "2026-01-01",
  endDate: null,
  rawText: "Amoxicillin 500mg twice daily",
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe("PUT /api/scanner — doctorId is never trusted from the request body", () => {
  it("attributes the created records to the session's own doctor even when a different doctorId is supplied in the body", async () => {
    const callerDoctor = { id: "real-doctor-id", userId: "user-doctor-1", isVerified: true }
    mockAuth.mockResolvedValue({
      user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR" },
    })
    mockPrisma.doctor.findUnique.mockResolvedValue(callerDoctor)
    mockPrisma.patient.findUnique.mockResolvedValue({ id: "patient-1", userId: "user-patient-1" })
    mockPrisma.doctorPatient.findUnique.mockResolvedValue({
      doctorId: "real-doctor-id",
      patientId: "patient-1",
    })
    mockPrisma.prescription.create.mockResolvedValue({ id: "rx-1" })
    mockPrisma.medication.create.mockResolvedValue({ id: "med-1" })

    const req = makeRequest({
      patientId: "patient-1",
      doctorId: "someone-elses-doctor-id", // attacker-supplied — must be ignored
      parsedData: validParsedData,
    })

    const res = await PUT(req)
    expect(res.status).toBe(201)

    expect(mockPrisma.prescription.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ doctorId: "real-doctor-id" }) }),
    )
    expect(mockPrisma.medication.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ doctorId: "real-doctor-id" }) }),
    )
  })

  it("rejects a doctor who is not assigned to the patient, regardless of the doctorId in the body", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR" },
    })
    mockPrisma.doctor.findUnique.mockResolvedValue({
      id: "real-doctor-id",
      userId: "user-doctor-1",
      isVerified: true,
    })
    mockPrisma.patient.findUnique.mockResolvedValue({ id: "patient-1", userId: "user-patient-1" })
    mockPrisma.doctorPatient.findUnique.mockResolvedValue(null) // not assigned

    const req = makeRequest({
      patientId: "patient-1",
      doctorId: "real-doctor-id",
      parsedData: validParsedData,
    })

    const res = await PUT(req)
    expect(res.status).toBe(404)
    expect(mockPrisma.prescription.create).not.toHaveBeenCalled()
    expect(mockPrisma.medication.create).not.toHaveBeenCalled()
  })

  it("rejects an unverified doctor even when properly assigned", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR" },
    })
    mockPrisma.doctor.findUnique.mockResolvedValue({
      id: "real-doctor-id",
      userId: "user-doctor-1",
      isVerified: false,
    })
    mockPrisma.patient.findUnique.mockResolvedValue({ id: "patient-1", userId: "user-patient-1" })
    mockPrisma.doctorPatient.findUnique.mockResolvedValue({
      doctorId: "real-doctor-id",
      patientId: "patient-1",
    })

    const req = makeRequest({
      patientId: "patient-1",
      parsedData: validParsedData,
    })

    const res = await PUT(req)
    expect(res.status).toBe(403)
    expect(mockPrisma.medication.create).not.toHaveBeenCalled()
  })

  it("rejects a PATIENT-role session outright", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "user-patient-1", email: "p@e.com", role: "PATIENT" },
    })

    const req = makeRequest({
      patientId: "patient-1",
      doctorId: "some-doctor-id",
      parsedData: validParsedData,
    })

    const res = await PUT(req)
    expect(res.status).toBe(403)
    expect(mockPrisma.medication.create).not.toHaveBeenCalled()
  })
})

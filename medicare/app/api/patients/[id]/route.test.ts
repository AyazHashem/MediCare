import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/lib/auth", () => ({ auth: vi.fn() }))
vi.mock("@/lib/prisma", () => ({
  prisma: {
    doctor: { findUnique: vi.fn() },
    patient: { findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
    doctorPatient: { findUnique: vi.fn() },
  },
}))

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { DELETE, GET } from "./route"

const mockAuth = auth as unknown as ReturnType<typeof vi.fn>
const mockPrisma = prisma as unknown as {
  doctor: { findUnique: ReturnType<typeof vi.fn> }
  patient: { findUnique: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> }
  doctorPatient: { findUnique: ReturnType<typeof vi.fn> }
}

const patient = { id: "patient-1", userId: "user-patient-1", firstName: "Pat", lastName: "Ient" }

function makeRequest() {
  return new Request("http://localhost/api/patients/patient-1")
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe("GET /api/patients/[id]", () => {
  it("lets a patient view their own record (the exact case the old id-confusion bug broke for everyone)", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "user-patient-1", email: "p@e.com", role: "PATIENT" },
    })
    mockPrisma.patient.findUnique.mockResolvedValue(patient)

    const res = await GET(makeRequest(), { params: Promise.resolve({ id: "patient-1" }) })
    expect(res.status).toBe(200)
  })

  it("denies (404, not 403) a patient reading another patient's record", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "user-someone-else", email: "x@e.com", role: "PATIENT" },
    })
    mockPrisma.patient.findUnique.mockResolvedValue(patient)

    const res = await GET(makeRequest(), { params: Promise.resolve({ id: "patient-1" }) })
    expect(res.status).toBe(404)
  })

  it("denies a doctor with no DoctorPatient link", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR" },
    })
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    mockPrisma.doctor.findUnique.mockResolvedValue({ id: "doctor-1", userId: "user-doctor-1" })
    mockPrisma.doctorPatient.findUnique.mockResolvedValue(null)

    const res = await GET(makeRequest(), { params: Promise.resolve({ id: "patient-1" }) })
    expect(res.status).toBe(404)
  })
})

describe("DELETE /api/patients/[id]", () => {
  it("soft-deletes (sets deactivatedAt) rather than calling prisma.patient.delete", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR" },
    })
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    mockPrisma.doctor.findUnique.mockResolvedValue({ id: "doctor-1", userId: "user-doctor-1" })
    mockPrisma.doctorPatient.findUnique.mockResolvedValue({
      doctorId: "doctor-1",
      patientId: "patient-1",
    })
    mockPrisma.patient.update.mockResolvedValue({ ...patient, deactivatedAt: new Date() })

    const res = await DELETE(makeRequest(), { params: Promise.resolve({ id: "patient-1" }) })

    expect(res.status).toBe(200)
    expect(mockPrisma.patient.delete).not.toHaveBeenCalled()
    expect(mockPrisma.patient.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "patient-1" },
        data: expect.objectContaining({ deactivatedAt: expect.any(Date) }),
      }),
    )
  })

  it("rejects an unassigned doctor's delete attempt", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR" },
    })
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    mockPrisma.doctor.findUnique.mockResolvedValue({ id: "doctor-1", userId: "user-doctor-1" })
    mockPrisma.doctorPatient.findUnique.mockResolvedValue(null)

    const res = await DELETE(makeRequest(), { params: Promise.resolve({ id: "patient-1" }) })

    expect(res.status).toBe(404)
    expect(mockPrisma.patient.update).not.toHaveBeenCalled()
    expect(mockPrisma.patient.delete).not.toHaveBeenCalled()
  })

  it("rejects a PATIENT-role session outright", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "user-patient-1", email: "p@e.com", role: "PATIENT" },
    })

    const res = await DELETE(makeRequest(), { params: Promise.resolve({ id: "patient-1" }) })

    expect(res.status).toBe(403)
    expect(mockPrisma.patient.update).not.toHaveBeenCalled()
    expect(mockPrisma.patient.delete).not.toHaveBeenCalled()
  })
})

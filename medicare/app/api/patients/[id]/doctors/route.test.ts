import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/lib/auth", () => ({ auth: vi.fn() }))
vi.mock("@/lib/prisma", () => ({
  prisma: {
    patient: { findUnique: vi.fn() },
    doctor: { findUnique: vi.fn() },
    doctorPatient: { findUnique: vi.fn(), create: vi.fn() },
  },
}))

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { POST } from "./route"

const mockAuth = auth as unknown as ReturnType<typeof vi.fn>
const mockPrisma = prisma as unknown as {
  patient: { findUnique: ReturnType<typeof vi.fn> }
  doctor: { findUnique: ReturnType<typeof vi.fn> }
  doctorPatient: { findUnique: ReturnType<typeof vi.fn>; create: ReturnType<typeof vi.fn> }
}

function makeRequest(body: unknown) {
  return new Request("http://localhost/api/patients/patient-1/doctors", {
    method: "POST",
    body: JSON.stringify(body),
  })
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe("POST /api/patients/[id]/doctors", () => {
  it("rejects a DOCTOR-role session outright — a doctor can never add themselves to a patient", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR" } })

    const res = await POST(makeRequest({ licenseNumber: "LIC-1" }), {
      params: Promise.resolve({ id: "patient-1" }),
    })

    expect(res.status).toBe(403)
    expect(mockPrisma.doctorPatient.create).not.toHaveBeenCalled()
  })

  it("rejects a patient acting on someone else's account", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user-someone-else", email: "x@e.com", role: "PATIENT" } })
    mockPrisma.patient.findUnique.mockResolvedValue({ id: "patient-1", userId: "user-patient-1" })

    const res = await POST(makeRequest({ licenseNumber: "LIC-1" }), {
      params: Promise.resolve({ id: "patient-1" }),
    })

    expect(res.status).toBe(404)
    expect(mockPrisma.doctorPatient.create).not.toHaveBeenCalled()
  })

  it("rejects adding an unverified doctor even if the license number is real", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user-patient-1", email: "p@e.com", role: "PATIENT" } })
    mockPrisma.patient.findUnique.mockResolvedValue({ id: "patient-1", userId: "user-patient-1" })
    mockPrisma.doctor.findUnique.mockResolvedValue({ id: "doctor-1", isVerified: false })

    const res = await POST(makeRequest({ licenseNumber: "LIC-1" }), {
      params: Promise.resolve({ id: "patient-1" }),
    })

    expect(res.status).toBe(404)
    expect(mockPrisma.doctorPatient.create).not.toHaveBeenCalled()
  })

  it("rejects a duplicate link with 409", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user-patient-1", email: "p@e.com", role: "PATIENT" } })
    mockPrisma.patient.findUnique.mockResolvedValue({ id: "patient-1", userId: "user-patient-1" })
    mockPrisma.doctor.findUnique.mockResolvedValue({ id: "doctor-1", isVerified: true })
    mockPrisma.doctorPatient.findUnique.mockResolvedValue({ doctorId: "doctor-1", patientId: "patient-1" })

    const res = await POST(makeRequest({ licenseNumber: "LIC-1" }), {
      params: Promise.resolve({ id: "patient-1" }),
    })

    expect(res.status).toBe(409)
    expect(mockPrisma.doctorPatient.create).not.toHaveBeenCalled()
  })

  it("creates the link for a verified doctor added by the patient themself", async () => {
    mockAuth.mockResolvedValue({ user: { id: "user-patient-1", email: "p@e.com", role: "PATIENT" } })
    mockPrisma.patient.findUnique.mockResolvedValue({ id: "patient-1", userId: "user-patient-1" })
    mockPrisma.doctor.findUnique.mockResolvedValue({ id: "doctor-1", isVerified: true })
    mockPrisma.doctorPatient.findUnique.mockResolvedValue(null)
    mockPrisma.doctorPatient.create.mockResolvedValue({
      doctorId: "doctor-1",
      patientId: "patient-1",
      doctor: { firstName: "Jane", lastName: "Doe", specialization: "Cardiology" },
    })

    const res = await POST(makeRequest({ licenseNumber: "LIC-1" }), {
      params: Promise.resolve({ id: "patient-1" }),
    })

    expect(res.status).toBe(201)
    expect(mockPrisma.doctorPatient.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: { doctorId: "doctor-1", patientId: "patient-1" } }),
    )
  })
})

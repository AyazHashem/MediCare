import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/lib/prisma", () => ({
  prisma: {
    doctor: { findUnique: vi.fn() },
    patient: { findUnique: vi.fn() },
    doctorPatient: { findUnique: vi.fn() },
  },
}))

import { prisma } from "@/lib/prisma"
import {
  requireDoctorAssignment,
  requirePatientSelf,
  requirePatientSelfOrAssignedDoctor,
  requireSession,
} from "./authz"

const mockPrisma = prisma as unknown as {
  doctor: { findUnique: ReturnType<typeof vi.fn> }
  patient: { findUnique: ReturnType<typeof vi.fn> }
  doctorPatient: { findUnique: ReturnType<typeof vi.fn> }
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe("requireSession", () => {
  it("returns 401 when there is no session", () => {
    const result = requireSession(null)
    expect(result).toEqual({ ok: false, status: 401, error: "Unauthorized" })
  })

  it("returns the session user when present", () => {
    const user = { id: "u1", email: "a@b.com", role: "PATIENT", profileId: null }
    const result = requireSession({ user })
    expect(result).toEqual({ ok: true, value: user })
  })
})

describe("requirePatientSelfOrAssignedDoctor", () => {
  const patient = { id: "patient-1", userId: "user-patient-1" }

  it("returns 401 with no session", async () => {
    const result = await requirePatientSelfOrAssignedDoctor(null, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(401)
  })

  it("returns 404 when the patient record does not exist", async () => {
    mockPrisma.patient.findUnique.mockResolvedValue(null)
    const session = { user: { id: "user-patient-1", email: "a@b.com", role: "PATIENT", profileId: null } }
    const result = await requirePatientSelfOrAssignedDoctor(session, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(404)
  })

  it("allows a patient to access their own record", async () => {
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    const session = { user: { id: "user-patient-1", email: "a@b.com", role: "PATIENT", profileId: null } }
    const result = await requirePatientSelfOrAssignedDoctor(session, "patient-1")
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.patient).toEqual(patient)
  })

  it("denies (404) a patient accessing another patient's record", async () => {
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    const session = { user: { id: "user-someone-else", email: "x@y.com", role: "PATIENT", profileId: null } }
    const result = await requirePatientSelfOrAssignedDoctor(session, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(404)
  })

  it("allows a doctor with a DoctorPatient link", async () => {
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    mockPrisma.doctor.findUnique.mockResolvedValue({ id: "doctor-1", userId: "user-doctor-1" })
    mockPrisma.doctorPatient.findUnique.mockResolvedValue({
      doctorId: "doctor-1",
      patientId: "patient-1",
    })
    const session = { user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR", profileId: null } }
    const result = await requirePatientSelfOrAssignedDoctor(session, "patient-1")
    expect(result.ok).toBe(true)
  })

  it("denies (404) a doctor with no DoctorPatient link", async () => {
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    mockPrisma.doctor.findUnique.mockResolvedValue({ id: "doctor-1", userId: "user-doctor-1" })
    mockPrisma.doctorPatient.findUnique.mockResolvedValue(null)
    const session = { user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR", profileId: null } }
    const result = await requirePatientSelfOrAssignedDoctor(session, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(404)
  })

  it("denies (404) a DOCTOR-role session with no linked Doctor record", async () => {
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    mockPrisma.doctor.findUnique.mockResolvedValue(null)
    const session = { user: { id: "user-orphaned", email: "o@e.com", role: "DOCTOR", profileId: null } }
    const result = await requirePatientSelfOrAssignedDoctor(session, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(404)
  })
})

describe("requireDoctorAssignment", () => {
  const patient = { id: "patient-1", userId: "user-patient-1" }
  const doctor = { id: "doctor-1", userId: "user-doctor-1" }

  it("returns 403 for a non-doctor role", async () => {
    const session = { user: { id: "user-patient-1", email: "a@b.com", role: "PATIENT", profileId: null } }
    const result = await requireDoctorAssignment(session, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(403)
  })

  it("returns 403 for a DOCTOR-role session with no linked Doctor record", async () => {
    mockPrisma.doctor.findUnique.mockResolvedValue(null)
    const session = { user: { id: "user-orphaned", email: "o@e.com", role: "DOCTOR", profileId: null } }
    const result = await requireDoctorAssignment(session, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(403)
  })

  it("returns 404 when no DoctorPatient link exists", async () => {
    mockPrisma.doctor.findUnique.mockResolvedValue(doctor)
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    mockPrisma.doctorPatient.findUnique.mockResolvedValue(null)
    const session = { user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR", profileId: null } }
    const result = await requireDoctorAssignment(session, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(404)
  })

  it("succeeds when the DoctorPatient link exists", async () => {
    mockPrisma.doctor.findUnique.mockResolvedValue(doctor)
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    mockPrisma.doctorPatient.findUnique.mockResolvedValue({
      doctorId: "doctor-1",
      patientId: "patient-1",
    })
    const session = { user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR", profileId: null } }
    const result = await requireDoctorAssignment(session, "patient-1")
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value.doctor).toEqual(doctor)
      expect(result.value.patient).toEqual(patient)
    }
  })
})

describe("requirePatientSelf", () => {
  const patient = { id: "patient-1", userId: "user-patient-1" }

  it("returns 401 with no session", async () => {
    const result = await requirePatientSelf(null, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(401)
  })

  it("returns 403 for a DOCTOR-role session, even one already assigned to the patient", async () => {
    const session = { user: { id: "user-doctor-1", email: "d@e.com", role: "DOCTOR", profileId: null } }
    const result = await requirePatientSelf(session, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(403)
  })

  it("allows a patient acting on their own record", async () => {
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    const session = { user: { id: "user-patient-1", email: "a@b.com", role: "PATIENT", profileId: "patient-1" } }
    const result = await requirePatientSelf(session, "patient-1")
    expect(result.ok).toBe(true)
  })

  it("denies (404) a patient acting on someone else's record", async () => {
    mockPrisma.patient.findUnique.mockResolvedValue(patient)
    const session = { user: { id: "user-someone-else", email: "x@y.com", role: "PATIENT", profileId: "other" } }
    const result = await requirePatientSelf(session, "patient-1")
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.status).toBe(404)
  })
})

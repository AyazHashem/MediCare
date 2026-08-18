import { prisma } from "@/lib/prisma"
import type { Doctor, Patient } from "@prisma/client"
import type { Session } from "next-auth"

export type AuthSession = Pick<Session, "user">
export type SessionUser = Session["user"]

export type AuthzResult<T> =
  | { ok: true; value: T }
  | { ok: false; status: 401 | 403 | 404; error: string }

const UNAUTHORIZED: AuthzResult<never> = { ok: false, status: 401, error: "Unauthorized" }
const FORBIDDEN: AuthzResult<never> = { ok: false, status: 403, error: "Forbidden" }
const NOT_FOUND: AuthzResult<never> = { ok: false, status: 404, error: "Patient not found" }

export function requireSession(session: AuthSession | null | undefined): AuthzResult<SessionUser> {
  if (!session?.user) {
    return UNAUTHORIZED
  }

  return { ok: true, value: session.user }
}

export async function getDoctorRecord(userId: string): Promise<Doctor | null> {
  return prisma.doctor.findUnique({ where: { userId } })
}

export async function getPatientRecord(userId: string): Promise<Patient | null> {
  return prisma.patient.findUnique({ where: { userId } })
}

/**
 * Authorizes access to a patient's data: the patient themself, or a doctor
 * with a confirmed DoctorPatient link. Returns 404 (not 403) on ownership
 * failure so the response never confirms whether the patient id exists.
 */
export async function requirePatientSelfOrAssignedDoctor(
  session: AuthSession | null,
  patientId: string,
): Promise<AuthzResult<{ patient: Patient }>> {
  const sessionResult = requireSession(session)
  if (!sessionResult.ok) return sessionResult
  const user = sessionResult.value

  const patient = await prisma.patient.findUnique({ where: { id: patientId } })
  if (!patient) return NOT_FOUND

  if (user.role === "PATIENT") {
    if (patient.userId !== user.id) return NOT_FOUND
    return { ok: true, value: { patient } }
  }

  if (user.role === "DOCTOR") {
    const doctor = await getDoctorRecord(user.id)
    if (!doctor) return NOT_FOUND

    const link = await prisma.doctorPatient.findUnique({
      where: { doctorId_patientId: { doctorId: doctor.id, patientId: patient.id } },
    })
    if (!link) return NOT_FOUND

    return { ok: true, value: { patient } }
  }

  return NOT_FOUND
}

/**
 * Authorizes an action that must be initiated by the patient themself —
 * stricter than requirePatientSelfOrAssignedDoctor, which also allows an
 * already-assigned doctor through. Used for creating/revoking the
 * DoctorPatient relationship itself: a doctor must never be able to add
 * or remove themselves from a patient's care team, only the patient can.
 */
export async function requirePatientSelf(
  session: AuthSession | null,
  patientId: string,
): Promise<AuthzResult<{ patient: Patient }>> {
  const sessionResult = requireSession(session)
  if (!sessionResult.ok) return sessionResult
  const user = sessionResult.value

  if (user.role !== "PATIENT") return FORBIDDEN

  const patient = await prisma.patient.findUnique({ where: { id: patientId } })
  if (!patient) return NOT_FOUND
  if (patient.userId !== user.id) return NOT_FOUND

  return { ok: true, value: { patient } }
}

/**
 * Authorizes a doctor-only mutation against a specific patient: the caller
 * must be role DOCTOR (403 otherwise) and have a confirmed DoctorPatient
 * link to the target patient (404 otherwise, same not-found-shaped response
 * as ownership failures above).
 */
export async function requireDoctorAssignment(
  session: AuthSession | null,
  patientId: string,
): Promise<AuthzResult<{ doctor: Doctor; patient: Patient }>> {
  const sessionResult = requireSession(session)
  if (!sessionResult.ok) return sessionResult
  const user = sessionResult.value

  if (user.role !== "DOCTOR") return FORBIDDEN

  const doctor = await getDoctorRecord(user.id)
  if (!doctor) return FORBIDDEN

  const patient = await prisma.patient.findUnique({ where: { id: patientId } })
  if (!patient) return NOT_FOUND

  const link = await prisma.doctorPatient.findUnique({
    where: { doctorId_patientId: { doctorId: doctor.id, patientId: patient.id } },
  })
  if (!link) return NOT_FOUND

  return { ok: true, value: { doctor, patient } }
}

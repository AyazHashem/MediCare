"use client"

import React, { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { usePatient } from "@/hooks/usePatient"
import {
  usePatientMedications,
  useUpdateMedication,
  useCancelMedication,
} from "@/hooks/useMedications"
import { MedicationList } from "@/components/patient/MedicationList"
import { PrescribeMedicationModal } from "@/components/doctor/PrescribeMedicationModal"
import { Modal } from "@/components/common/Modal"
import { BloodGroupBadge } from "@/components/common/Badge"
import { formatDate, calculateAge } from "@/lib/utils"
import { useToast } from "@/components/Providers"
import { Medication } from "@/types"
import {
  ArrowLeft,
  Pill,
  Plus,
  Loader2,
  Calendar,
  User,
  Clock,
} from "lucide-react"

export default function PatientMedicationsPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const { showToast } = useToast()

  const patientId = params?.id as string
  const doctorId = session?.user?.doctorId || session?.user?.id
  const isDoctor = session?.user?.role === "DOCTOR"

  const { data: patient, isLoading: loadingPatient } = usePatient(patientId)
  const { data: medications = [], isLoading: loadingMeds } =
    usePatientMedications(patientId)

  const updateMedMutation = useUpdateMedication(patientId)
  const cancelMedMutation = useCancelMedication(patientId)

  const [prescribeModalOpen, setPrescribeModalOpen] = useState(false)
  const [editingMed, setEditingMed] = useState<Medication | null>(null)
  const [editDosage, setEditDosage] = useState("")
  const [editFrequency, setEditFrequency] = useState("")
  const [editInstructions, setEditInstructions] = useState("")
  const [editEndDate, setEditEndDate] = useState("")

  const handleEditMedication = (med: Medication) => {
    setEditingMed(med)
    setEditDosage(med.dosage)
    setEditFrequency(med.frequency)
    setEditInstructions(med.instructions || "")
    setEditEndDate(
      med.endDate ? new Date(med.endDate).toISOString().split("T")[0] : ""
    )
  }

  const handleSaveMedicationEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingMed) return
    try {
      await updateMedMutation.mutateAsync({
        id: editingMed.id,
        data: {
          dosage: editDosage,
          frequency: editFrequency,
          instructions: editInstructions,
          endDate: editEndDate ? new Date(editEndDate).toISOString() : null,
        },
      })
      showToast("success", `Updated medication regimen for ${editingMed.name}`)
      setEditingMed(null)
    } catch (err: any) {
      showToast("error", err?.message || "Failed to update medication")
    }
  }

  const handleCancelMedication = async (medId: string) => {
    if (
      !confirm(
        "Are you sure you want to discontinue this medication regimen?"
      )
    )
      return
    try {
      await cancelMedMutation.mutateAsync(medId)
      showToast("success", "Medication regimen discontinued")
    } catch (err: any) {
      showToast("error", err?.message || "Failed to discontinue medication")
    }
  }

  if (loadingPatient || loadingMeds) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm font-medium">Loading medication regimens...</p>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="p-12 text-center">
        <p className="text-sm text-slate-500">Patient not found</p>
        <Link
          href={isDoctor ? "/doctor" : "/patient"}
          className="mt-4 text-xs font-bold text-teal-600 underline"
        >
          Return to Dashboard
        </Link>
      </div>
    )
  }

  const profile = patient.medicalProfile

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link
            href={`/patient/${patient.id}`}
            className="hover:text-teal-600 flex items-center gap-1 font-semibold"
          >
            <ArrowLeft className="w-4 h-4" /> Patient Clinical Chart
          </Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white font-medium">
            Medications
          </span>
        </div>

        {isDoctor && doctorId && (
          <button
            onClick={() => setPrescribeModalOpen(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/25 flex items-center gap-2 transition-all hover:scale-105"
          >
            <Plus className="w-4 h-4" /> Prescribe Regimen
          </button>
        )}
      </div>

      {/* Patient Header Banner */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 font-extrabold text-xl flex items-center justify-center shadow-lg">
            {patient.firstName[0]}
            {patient.lastName[0]}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight">
                {patient.firstName} {patient.lastName} — Medication Schedule
              </h1>
              {profile?.bloodGroup && (
                <BloodGroupBadge group={profile.bloodGroup} />
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-3">
              <span>
                Born {formatDate(patient.dateOfBirth)} (
                {calculateAge(patient.dateOfBirth)})
              </span>
              {patient.phoneNumber && <span>• {patient.phoneNumber}</span>}
              {patient.user?.email && <span>• {patient.user.email}</span>}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-teal-300">
          <Pill className="w-4 h-4 text-teal-400" />
          <span>{medications.length} Total Regimens</span>
        </div>
      </div>

      {/* Medication List */}
      <MedicationList
        medications={medications}
        isDoctorView={isDoctor}
        onEdit={handleEditMedication}
        onCancel={handleCancelMedication}
        onAddMedication={() => setPrescribeModalOpen(true)}
      />

      {/* Prescribe Modal */}
      {isDoctor && doctorId && (
        <PrescribeMedicationModal
          isOpen={prescribeModalOpen}
          onClose={() => setPrescribeModalOpen(false)}
          patientId={patient.id}
          doctorId={doctorId}
          patientName={`${patient.firstName} ${patient.lastName}`}
        />
      )}

      {/* Edit Medication Modal */}
      {editingMed && (
        <Modal
          isOpen={!!editingMed}
          onClose={() => setEditingMed(null)}
          title={`Modify Regimen: ${editingMed.name}`}
          description="Update dosage strength, administration schedule, or treatment duration."
          maxWidth="md"
        >
          <form onSubmit={handleSaveMedicationEdit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Dosage Strength
              </label>
              <input
                type="text"
                required
                value={editDosage}
                onChange={(e) => setEditDosage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Frequency
              </label>
              <input
                type="text"
                required
                value={editFrequency}
                onChange={(e) => setEditFrequency(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Instructions
              </label>
              <input
                type="text"
                value={editInstructions}
                onChange={(e) => setEditInstructions(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                End Date (Optional)
              </label>
              <input
                type="date"
                value={editEndDate}
                onChange={(e) => setEditEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setEditingMed(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateMedMutation.isPending}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/25"
              >
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}

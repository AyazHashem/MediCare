"use client"

import React, { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useSession } from "next-auth/react"
import {
  usePatient,
  usePatientReports,
  usePatientPrescriptions,
  useAddPatientReport,
} from "@/hooks/usePatient"
import {
  usePatientMedications,
  useUpdateMedication,
  useCancelMedication,
} from "@/hooks/useMedications"
import { MedicationList } from "@/components/patient/MedicationList"
import { PrescriptionList } from "@/components/patient/PrescriptionList"
import { ReportViewer } from "@/components/patient/ReportViewer"
import { PrescribeMedicationModal } from "@/components/doctor/PrescribeMedicationModal"
import { QRCodeModal } from "@/components/patient/QRCodeModal"
import { Modal } from "@/components/common/Modal"
import { BloodGroupBadge, AllergyBadge } from "@/components/common/Badge"
import { formatDate, calculateAge } from "@/lib/utils"
import { useToast } from "@/components/Providers"
import { Medication } from "@/types"
import {
  ArrowLeft,
  Pill,
  FileSpreadsheet,
  FileText,
  ShieldAlert,
  Plus,
  QrCode,
  Calendar,
  Phone,
  User,
  HeartPulse,
  Loader2,
  Clock,
} from "lucide-react"

export default function PatientDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const { showToast } = useToast()

  const patientId = params?.id as string
  const doctorId = session?.user?.doctorId || session?.user?.id

  const { data: patient, isLoading: loadingPatient } = usePatient(patientId)
  const { data: medications = [] } = usePatientMedications(patientId)
  const { data: reports = [] } = usePatientReports(patientId)
  const { data: prescriptions = [] } = usePatientPrescriptions(patientId)

  const updateMedMutation = useUpdateMedication(patientId)
  const cancelMedMutation = useCancelMedication(patientId)
  const addReportMutation = useAddPatientReport(patientId)

  // Tab & Modal states
  const [activeTab, setActiveTab] = useState<"medications" | "prescriptions" | "reports">("medications")
  const [prescribeModalOpen, setPrescribeModalOpen] = useState(false)
  const [qrModalOpen, setQrModalOpen] = useState(false)
  const [addReportModalOpen, setAddReportModalOpen] = useState(false)

  // Edit Medication state
  const [editingMed, setEditingMed] = useState<Medication | null>(null)
  const [editDosage, setEditDosage] = useState("")
  const [editFrequency, setEditFrequency] = useState("")
  const [editInstructions, setEditInstructions] = useState("")
  const [editEndDate, setEditEndDate] = useState("")

  // Add Report Form state
  const [reportTitle, setReportTitle] = useState("")
  const [reportType, setReportType] = useState("LAB")
  const [reportNotes, setReportNotes] = useState("")
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0])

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
    if (!confirm("Are you sure you want to discontinue this medication regimen?")) return
    try {
      await cancelMedMutation.mutateAsync(medId)
      showToast("success", "Medication regimen discontinued")
    } catch (err: any) {
      showToast("error", err?.message || "Failed to discontinue medication")
    }
  }

  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await addReportMutation.mutateAsync({
        title: reportTitle,
        type: reportType,
        notes: reportNotes,
        reportedAt: reportDate,
      })
      showToast("success", "Diagnostic report saved to chart")
      setAddReportModalOpen(false)
      setReportTitle("")
      setReportNotes("")
    } catch (err: any) {
      showToast("error", err?.message || "Failed to save report")
    }
  }

  if (loadingPatient) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm font-medium">Opening clinical chart...</p>
      </div>
    )
  }

  if (!patient) {
    return (
      <div className="p-12 text-center">
        <p className="text-sm text-slate-500">Patient not found</p>
        <Link href="/doctor" className="mt-4 text-xs font-bold text-teal-600 underline">
          Return to Dashboard
        </Link>
      </div>
    )
  }

  const profile = patient.medicalProfile
  const isDoctor = session?.user?.role === "DOCTOR"

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href={isDoctor ? "/doctor" : "/patient"}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-teal-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
      </div>

      {/* Patient Header Banner */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 font-extrabold text-2xl flex items-center justify-center shadow-lg">
            {patient.firstName[0]}
            {patient.lastName[0]}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight">
                {patient.firstName} {patient.lastName}
              </h1>
              {profile?.bloodGroup && <BloodGroupBadge group={profile.bloodGroup} />}
            </div>
            <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-3">
              <span>
                Born {formatDate(patient.dateOfBirth)} ({calculateAge(patient.dateOfBirth)})
              </span>
              {patient.phoneNumber && <span>• {patient.phoneNumber}</span>}
              {patient.user?.email && <span>• {patient.user.email}</span>}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setQrModalOpen(true)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-2 transition-colors"
          >
            <QrCode className="w-4 h-4 text-teal-400" /> Emergency QR Pass
          </button>
          {isDoctor && doctorId && (
            <button
              onClick={() => setPrescribeModalOpen(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/25 flex items-center gap-2 transition-all hover:scale-105"
            >
              <Plus className="w-4 h-4" /> Prescribe Regimen
            </button>
          )}
        </div>
      </div>

      {/* Critical Medical Alert Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div>
          <span className="block font-bold text-rose-500 uppercase tracking-wider text-[10px] mb-1 flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5" /> Severe Allergies
          </span>
          {profile?.allergies && profile.allergies.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {profile.allergies.map((a, i) => (
                <AllergyBadge key={i} name={a} />
              ))}
            </div>
          ) : (
            <span className="text-slate-400 italic">None recorded.</span>
          )}
        </div>

        <div>
          <span className="block font-bold text-amber-500 uppercase tracking-wider text-[10px] mb-1">
            Chronic Conditions
          </span>
          {profile?.chronicConditions && profile.chronicConditions.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {profile.chronicConditions.map((c, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium"
                >
                  {c}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-slate-400 italic">None documented.</span>
          )}
        </div>

        <div>
          <span className="block font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1">
            Emergency Contacts
          </span>
          {profile?.emergencyContact ? (
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              {profile.emergencyContact}{" "}
              <span className="text-slate-500 font-normal">
                ({profile.emergencyPhone || "No phone"})
              </span>
            </p>
          ) : (
            <span className="text-slate-400 italic">Not set.</span>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-6">
        <button
          onClick={() => setActiveTab("medications")}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "medications"
              ? "border-teal-600 text-teal-600 dark:text-teal-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
          }`}
        >
          <Pill className="w-4 h-4" /> Medications ({medications.length})
        </button>
        <button
          onClick={() => setActiveTab("prescriptions")}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "prescriptions"
              ? "border-teal-600 text-teal-600 dark:text-teal-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
          }`}
        >
          <FileText className="w-4 h-4" /> Prescriptions ({prescriptions.length})
        </button>
        <button
          onClick={() => setActiveTab("reports")}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === "reports"
              ? "border-teal-600 text-teal-600 dark:text-teal-400"
              : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" /> Diagnostic Reports ({reports.length})
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === "medications" && (
        <MedicationList
          medications={medications}
          isDoctorView={isDoctor}
          onEdit={handleEditMedication}
          onCancel={handleCancelMedication}
          onAddMedication={() => setPrescribeModalOpen(true)}
        />
      )}
      {activeTab === "prescriptions" && (
        <PrescriptionList prescriptions={prescriptions} />
      )}
      {activeTab === "reports" && (
        <ReportViewer
          reports={reports}
          isDoctorView={isDoctor}
          onAddReport={() => setAddReportModalOpen(true)}
        />
      )}

      {/* Prescribe Modal */}
      {doctorId && (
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
                className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white"
              >
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Add Report Modal */}
      <Modal
        isOpen={addReportModalOpen}
        onClose={() => setAddReportModalOpen(false)}
        title="Add Diagnostic / Lab Report"
        description="Attach medical tests, laboratory bloodwork, or imaging notes to this chart."
        maxWidth="md"
      >
        <form onSubmit={handleSaveReport} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Report Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Complete Blood Count (CBC) or Chest X-Ray"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Report Type
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              >
                <option value="LAB">Lab Test</option>
                <option value="IMAGING">Imaging / Radiology</option>
                <option value="CONSULTATION">Consultation</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Reported Date
              </label>
              <input
                type="date"
                required
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Clinical Observations & Notes
            </label>
            <textarea
              rows={3}
              placeholder="Summary of findings, normal/abnormal metrics..."
              value={reportNotes}
              onChange={(e) => setReportNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setAddReportModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addReportMutation.isPending}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white"
            >
              Save Report to Chart
            </button>
          </div>
        </form>
      </Modal>

      {/* QR Modal */}
      <QRCodeModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        patientId={patient.id}
      />
    </div>
  )
}

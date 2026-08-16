"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useSession } from "next-auth/react"
import { useDoctorPatients } from "@/hooks/useDoctor"
import { DoctorPatientList } from "@/components/doctor/DoctorPatientList"
import { PrescribeMedicationModal } from "@/components/doctor/PrescribeMedicationModal"
import { Patient } from "@/types"
import { Users, ArrowLeft, Loader2 } from "lucide-react"

export default function DoctorPatientsPage() {
  const { data: session } = useSession()
  const doctorId = session?.user?.doctorId || session?.user?.id

  const { data: patients = [], isLoading } = useDoctorPatients()
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [prescribeModalOpen, setPrescribeModalOpen] = useState(false)

  const handlePrescribe = (patient: Patient) => {
    setSelectedPatient(patient)
    setPrescribeModalOpen(true)
  }

  if (isLoading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
        <p className="text-sm font-medium">Loading patient directory...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Link href="/doctor" className="hover:text-teal-600 flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" /> Doctor Dashboard
            </Link>
            <span>/</span>
            <span>Patients Directory</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Patient Directory ({patients.length})
          </h1>
        </div>
      </div>

      {/* Patient List */}
      <DoctorPatientList patients={patients} onPrescribe={handlePrescribe} />

      {/* Prescribe Modal */}
      {selectedPatient && doctorId && (
        <PrescribeMedicationModal
          isOpen={prescribeModalOpen}
          onClose={() => setPrescribeModalOpen(false)}
          patientId={selectedPatient.id}
          doctorId={doctorId}
          patientName={`${selectedPatient.firstName} ${selectedPatient.lastName}`}
        />
      )}
    </div>
  )
}

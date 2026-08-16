"use client"

import React, { useState, useEffect } from "react"
import { Modal } from "@/components/common/Modal"
import { MedicalProfile } from "@/types"
import { useUpdateMedicalProfile } from "@/hooks/usePatient"
import { useToast } from "@/components/Providers"
import { Plus, X, Loader2, HeartHandshake, ShieldAlert } from "lucide-react"

interface MedicalProfileModalProps {
  isOpen: boolean
  onClose: () => void
  patientId: string
  initialProfile?: MedicalProfile | null
}

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"]

export function MedicalProfileModal({
  isOpen,
  onClose,
  patientId,
  initialProfile,
}: MedicalProfileModalProps) {
  const { showToast } = useToast()
  const updateMutation = useUpdateMedicalProfile(patientId)

  const [bloodGroup, setBloodGroup] = useState("Unknown")
  const [allergies, setAllergies] = useState<string[]>([])
  const [chronicConditions, setChronicConditions] = useState<string[]>([])
  const [hereditaryDiseases, setHereditaryDiseases] = useState<string[]>([])
  const [emergencyContact, setEmergencyContact] = useState("")
  const [emergencyPhone, setEmergencyPhone] = useState("")

  // Input states for tag additions
  const [newAllergy, setNewAllergy] = useState("")
  const [newCondition, setNewCondition] = useState("")
  const [newDisease, setNewDisease] = useState("")

  useEffect(() => {
    if (initialProfile) {
      setBloodGroup(initialProfile.bloodGroup || "Unknown")
      setAllergies(initialProfile.allergies || [])
      setChronicConditions(initialProfile.chronicConditions || [])
      setHereditaryDiseases(initialProfile.hereditaryDiseases || [])
      setEmergencyContact(initialProfile.emergencyContact || "")
      setEmergencyPhone(initialProfile.emergencyPhone || "")
    }
  }, [initialProfile, isOpen])

  const addTag = (
    value: string,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    clearInput: () => void
  ) => {
    const trimmed = value.trim()
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed])
      clearInput()
    }
  }

  const removeTag = (
    index: number,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setList(list.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await updateMutation.mutateAsync({
        bloodGroup,
        allergies,
        chronicConditions,
        hereditaryDiseases,
        emergencyContact,
        emergencyPhone,
      })
      showToast("success", "Medical profile updated successfully")
      onClose()
    } catch (err: any) {
      showToast("error", err?.message || "Failed to update profile")
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Critical Health Profile"
      description="This medical data is embedded into your emergency QR code pass."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Blood Group */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Blood Group
          </label>
          <div className="grid grid-cols-4 gap-2">
            {BLOOD_GROUPS.map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => setBloodGroup(bg)}
                className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                  bloodGroup === bg
                    ? "bg-red-600 border-red-600 text-white shadow-sm"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-red-400"
                }`}
              >
                {bg}
              </button>
            ))}
          </div>
        </div>

        {/* Severe Allergies */}
        <div>
          <label className="block text-xs font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" /> Severe Allergies (Critical)
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              placeholder="e.g. Penicillin, Peanuts, Sulfa Drugs"
              value={newAllergy}
              onChange={(e) => setNewAllergy(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  addTag(newAllergy, allergies, setAllergies, () => setNewAllergy(""))
                }
              }}
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500/40"
            />
            <button
              type="button"
              onClick={() =>
                addTag(newAllergy, allergies, setAllergies, () => setNewAllergy(""))
              }
              className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white transition-colors"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 min-h-[32px]">
            {allergies.map((allergy, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-600 border border-rose-500/20"
              >
                {allergy}
                <button
                  type="button"
                  onClick={() => removeTag(i, allergies, setAllergies)}
                  className="hover:text-rose-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Chronic Conditions */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
            Chronic Conditions
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              placeholder="e.g. Hypertension, Asthma, Type 2 Diabetes"
              value={newCondition}
              onChange={(e) => setNewCondition(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  addTag(newCondition, chronicConditions, setChronicConditions, () =>
                    setNewCondition("")
                  )
                }
              }}
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
            <button
              type="button"
              onClick={() =>
                addTag(newCondition, chronicConditions, setChronicConditions, () =>
                  setNewCondition("")
                )
              }
              className="px-3 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white transition-colors"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5 min-h-[32px]">
            {chronicConditions.map((cond, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-600 border border-amber-500/20"
              >
                {cond}
                <button
                  type="button"
                  onClick={() => removeTag(i, chronicConditions, setChronicConditions)}
                  className="hover:text-amber-800"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Emergency Contact Name
            </label>
            <input
              type="text"
              placeholder="e.g. Jane Doe (Spouse)"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
              Emergency Contact Phone
            </label>
            <input
              type="tel"
              placeholder="+1 (555) 999-8888"
              value={emergencyPhone}
              onChange={(e) => setEmergencyPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/25 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            {updateMutation.isPending && (
              <Loader2 className="w-4 h-4 animate-spin" />
            )}
            Save Medical Profile
          </button>
        </div>
      </form>
    </Modal>
  )
}

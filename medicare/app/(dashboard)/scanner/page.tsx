"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { PrescriptionDropzone } from "@/components/scanner/PrescriptionDropzone"
import { PrescriptionReviewForm } from "@/components/scanner/PrescriptionReviewForm"
import { useScanPrescription } from "@/hooks/useScanner"
import { useDoctorPatients, useDoctors } from "@/hooks/useDoctor"
import { useToast } from "@/components/Providers"
import { ParsedPrescription } from "@/types"
import {
  ScanLine,
  Sparkles,
  CheckCircle2,
  FileText,
  AlertCircle,
  HelpCircle,
} from "lucide-react"

export default function ScannerPage() {
  const router = useRouter()
  const { data: session } = useSession()
  const { showToast } = useToast()

  const isDoctor = session?.user?.role === "DOCTOR"
  const defaultPatientId = session?.user?.patientId || ""
  const defaultDoctorId = session?.user?.doctorId || ""

  const { data: patients = [] } = useDoctorPatients()
  const { data: doctors = [] } = useDoctors()

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [parsedResult, setParsedResult] = useState<ParsedPrescription | null>(null)

  const scanMutation = useScanPrescription()

  const handleFileSelected = async (file: File) => {
    // Generate object URL for preview
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    setParsedResult(null)

    try {
      const res = await scanMutation.mutateAsync(file)
      if (res.success && res.parsed) {
        setParsedResult(res.parsed)
        showToast("success", "Prescription analyzed and parsed successfully!")
      } else {
        showToast("error", res.error || "OCR could not detect readable prescription text")
      }
    } catch (err: any) {
      showToast(
        "error",
        err?.message || "Failed to scan image. Please try another clearer image."
      )
    }
  }

  const handleReset = () => {
    setPreviewUrl(null)
    setParsedResult(null)
  }

  const handleSuccess = () => {
    handleReset()
    router.push(isDoctor ? "/doctor" : "/patient")
  }

  // Demo sample loader for testing without physical files
  const loadDemoSample = async () => {
    // Create a simulated canvas prescription
    const canvas = document.createElement("canvas")
    canvas.width = 600
    canvas.height = 400
    const ctx = canvas.getContext("2d")
    if (ctx) {
      ctx.fillStyle = "#f8fafc"
      ctx.fillRect(0, 0, 600, 400)
      ctx.fillStyle = "#0f172a"
      ctx.font = "bold 20px sans-serif"
      ctx.fillText("CLINICAL MEDICAL PRESCRIPTION", 40, 50)
      ctx.font = "14px sans-serif"
      ctx.fillText("Dr. Sarah Jenkins, MD - Cardiology", 40, 80)
      ctx.fillText("Date: " + new Date().toLocaleDateString(), 40, 110)
      ctx.strokeStyle = "#cbd5e1"
      ctx.strokeRect(40, 130, 520, 1)
      ctx.font = "bold 18px serif"
      ctx.fillText("Rx:", 40, 170)
      ctx.font = "bold 22px sans-serif"
      ctx.fillText("Tab. Amoxicillin 500mg", 80, 175)
      ctx.font = "16px sans-serif"
      ctx.fillText("Sig: 1-0-1 (Twice daily after meals)", 80, 210)
      ctx.fillText("Mitte: for 7 days", 80, 245)
      ctx.fillText("Take with water. Complete the entire prescribed course.", 80, 280)

      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], "sample-rx-amoxicillin.png", { type: "image/png" })
          handleFileSelected(file)
        }
      })
    }
  }

  return (
    <div className="space-y-6">
      {/* Title Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-teal-950 via-slate-900 to-slate-950 border border-teal-800/40 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center">
            <ScanLine className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              AI Prescription OCR Studio
            </h1>
            <p className="text-xs text-teal-300/80 mt-0.5">
              Extract medication names, dosages, and administration schedules automatically.
            </p>
          </div>
        </div>

        <button
          onClick={loadDemoSample}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 flex items-center gap-2 transition-colors"
        >
          <Sparkles className="w-4 h-4 text-teal-400" /> Test with Sample Rx Image
        </button>
      </div>

      {/* Main OCR Split Console */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Upload & Preview */}
        <div className="space-y-4">
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-teal-600" />
              Source Prescription Scan
            </h3>
            <PrescriptionDropzone
              onFileSelected={handleFileSelected}
              isScanning={scanMutation.isPending}
              previewUrl={previewUrl}
              onReset={handleReset}
            />
          </div>

          <div className="p-4 rounded-2xl bg-teal-500/5 border border-teal-500/20 text-xs text-slate-600 dark:text-slate-400 space-y-2">
            <p className="font-semibold text-teal-800 dark:text-teal-300 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-teal-500" /> Tips for High Accuracy OCR:
            </p>
            <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-500 dark:text-slate-400">
              <li>Ensure good lighting and avoid shadows on the prescription paper.</li>
              <li>Include the full drug line with dosage strength (e.g. 500mg, 10ml).</li>
              <li>Standard frequency notation (OD, BD, TID, 1-0-1) is auto-detected.</li>
            </ul>
          </div>
        </div>

        {/* Right: Review Form */}
        <div>
          {parsedResult ? (
            <PrescriptionReviewForm
              parsedData={parsedResult}
              patientId={defaultPatientId || (patients[0]?.id ?? "")}
              doctorId={defaultDoctorId || (doctors[0]?.id ?? "")}
              patients={patients}
              doctors={doctors}
              isDoctor={isDoctor}
              onSuccess={handleSuccess}
            />
          ) : (
            <div className="p-12 text-center rounded-3xl bg-white/50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center min-h-[380px]">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-3">
                <Sparkles className="w-6 h-6 opacity-60" />
              </div>
              <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">
                Awaiting Prescription Upload
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mt-1">
                Upload or drag a prescription file on the left to extract structured
                medication data in real-time.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

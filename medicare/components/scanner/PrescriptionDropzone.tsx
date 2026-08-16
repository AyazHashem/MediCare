"use client"

import React, { useState, useRef } from "react"
import { UploadCloud, FileImage, Sparkles, AlertCircle, RefreshCw } from "lucide-react"

interface PrescriptionDropzoneProps {
  onFileSelected: (file: File) => void
  isScanning: boolean
  previewUrl: string | null
  onReset: () => void
}

export function PrescriptionDropzone({
  onFileSelected,
  isScanning,
  previewUrl,
  onReset,
}: PrescriptionDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const file = e.dataTransfer.files?.[0]
    if (file && isValidFileType(file)) {
      onFileSelected(file)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file && isValidFileType(file)) {
      onFileSelected(file)
    }
  }

  const isValidFileType = (file: File) => {
    const valid = ["image/jpeg", "image/png", "image/webp", "image/tiff"]
    return valid.includes(file.type)
  }

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/tiff"
        onChange={handleFileChange}
        className="hidden"
      />

      {previewUrl ? (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 p-2 group">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Uploaded prescription scan"
            className="w-full max-h-[420px] object-contain rounded-xl mx-auto"
          />

          {/* Scanner laser animation */}
          {isScanning && (
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-teal-500/20 to-transparent flex flex-col justify-center items-center backdrop-blur-[2px]">
              <div className="w-full h-1 bg-teal-400 shadow-[0_0_15px_#2dd4bf] animate-bounce mb-4" />
              <div className="px-4 py-2 rounded-xl bg-slate-900/90 border border-teal-500/40 text-teal-300 text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-2xl">
                <Sparkles className="w-4 h-4 animate-spin" />
                Google Vision OCR Scanning...
              </div>
            </div>
          )}

          {!isScanning && (
            <button
              onClick={onReset}
              className="absolute top-4 right-4 p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 shadow-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-upload
            </button>
          )}
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`p-10 border-2 border-dashed rounded-3xl text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
            isDragOver
              ? "border-teal-500 bg-teal-50/50 dark:bg-teal-950/20 scale-[1.01]"
              : "border-slate-300 dark:border-slate-700/80 hover:border-teal-500/60 bg-white/50 dark:bg-slate-900/50"
          }`}
        >
          <div className="w-16 h-16 rounded-2xl bg-teal-500/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-4 shadow-inner">
            <UploadCloud className="w-8 h-8" />
          </div>
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Upload Physical Prescription
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
            Drag & drop prescription photo, or click to browse. JPEG, PNG, WEBP supported.
          </p>
          <span className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/20 transition-colors">
            Select Prescription Image
          </span>
        </div>
      )}
    </div>
  )
}

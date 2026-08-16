"use client"

import React, { useState, useRef } from "react"
import { UploadCloud, FileImage, Sparkles, AlertCircle, RefreshCw } from "lucide-react"

interface ScannerUploadProps {
  onFileSelected: (file: File) => void
  isScanning?: boolean
  disabled?: boolean
}

export function ScannerUpload({
  onFileSelected,
  isScanning = false,
  disabled = false,
}: ScannerUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    if (disabled || isScanning) return
    setIsDragOver(true)
  }

  const handleDragLeave = () => {
    setIsDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    if (disabled || isScanning) return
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
        disabled={disabled || isScanning}
        className="hidden"
      />

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => {
          if (!disabled && !isScanning) {
            fileInputRef.current?.click()
          }
        }}
        className={`p-8 sm:p-12 border-2 border-dashed rounded-3xl text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center ${
          isDragOver
            ? "border-teal-500 bg-teal-50/50 dark:bg-teal-950/20 scale-[1.01]"
            : "border-slate-300 dark:border-slate-700/80 hover:border-teal-500/60 bg-white/50 dark:bg-slate-900/50"
        } ${disabled || isScanning ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        <div className="w-16 h-16 rounded-2xl bg-teal-500/10 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-4 shadow-inner">
          <UploadCloud className="w-8 h-8" />
        </div>
        <h4 className="text-base font-bold text-slate-900 dark:text-white">
          Upload Physical Prescription
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
          Drag & drop prescription photo, or click to browse files. Supports JPEG, PNG, WEBP, and TIFF.
        </p>
        <button
          type="button"
          disabled={disabled || isScanning}
          className="mt-5 px-5 py-2.5 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/20 transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
        >
          Select Prescription Image
        </button>
      </div>
    </div>
  )
}

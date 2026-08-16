"use client"

import React from "react"
import { Sparkles, RefreshCw, ZoomIn, FileText, CheckCircle2 } from "lucide-react"

interface ScannerPreviewProps {
  previewUrl: string
  isScanning?: boolean
  onReset: () => void
  scanComplete?: boolean
}

export function ScannerPreview({
  previewUrl,
  isScanning = false,
  onReset,
  scanComplete = false,
}: ScannerPreviewProps) {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 p-2 group shadow-lg">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={previewUrl}
        alt="Prescription scan preview"
        className="w-full max-h-[420px] object-contain rounded-xl mx-auto"
      />

      {/* Laser Scanning Animation Overlay */}
      {isScanning && (
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-teal-500/20 to-transparent flex flex-col justify-center items-center backdrop-blur-[2px] rounded-xl">
          <div className="w-full h-1 bg-teal-400 shadow-[0_0_15px_#2dd4bf] animate-bounce mb-4" />
          <div className="px-4 py-2 rounded-xl bg-slate-900/90 border border-teal-500/40 text-teal-300 text-xs font-bold uppercase tracking-wider flex items-center gap-2 shadow-2xl">
            <Sparkles className="w-4 h-4 animate-spin text-teal-400" />
            Analyzing with Google Cloud Vision OCR...
          </div>
        </div>
      )}

      {/* Status Badges & Controls */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
        {scanComplete && !isScanning && (
          <div className="pointer-events-auto px-3 py-1.5 rounded-xl bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 shadow-lg backdrop-blur-md">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            OCR Processed
          </div>
        )}

        {!isScanning && (
          <button
            onClick={onReset}
            type="button"
            className="pointer-events-auto ml-auto px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 shadow-xl text-xs font-semibold flex items-center gap-1.5 transition-all backdrop-blur-md hover:scale-105"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Re-upload
          </button>
        )}
      </div>
    </div>
  )
}

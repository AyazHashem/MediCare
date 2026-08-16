"use client"

import React, { useState } from "react"
import { Modal } from "@/components/common/Modal"
import { usePatientQR } from "@/hooks/usePatient"
import { useToast } from "@/components/Providers"
import { QrCode, Download, Copy, Check, ExternalLink, Loader2, ShieldAlert } from "lucide-react"

interface QRCodeModalProps {
  isOpen: boolean
  onClose: () => void
  patientId: string
}

export function QRCodeModal({ isOpen, onClose, patientId }: QRCodeModalProps) {
  const { data: qrData, isLoading, error } = usePatientQR(isOpen ? patientId : null)
  const { showToast } = useToast()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!qrData?.emergencyUrl) return
    try {
      await navigator.clipboard.writeText(qrData.emergencyUrl)
      setCopied(true)
      showToast("success", "Emergency URL copied to clipboard")
      setTimeout(() => setCopied(false), 2500)
    } catch {
      showToast("error", "Could not copy URL to clipboard")
    }
  }

  const handleDownload = () => {
    if (!qrData?.qrCode) return
    const a = document.createElement("a")
    a.href = qrData.qrCode
    a.download = `medicore-emergency-qr-${patientId}.png`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    showToast("success", "QR Code image downloaded successfully")
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Emergency Medical QR Pass"
      description="First responders can scan this code to access critical life-saving information immediately without login."
      maxWidth="md"
    >
      {isLoading ? (
        <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin text-teal-500" />
          <p className="text-sm font-medium">Generating encrypted emergency pass...</p>
        </div>
      ) : error ? (
        <div className="p-6 text-center text-rose-500 bg-rose-500/10 rounded-2xl border border-rose-500/20">
          <ShieldAlert className="w-8 h-8 mx-auto mb-2" />
          <p className="text-sm font-semibold">Failed to generate QR code</p>
          <p className="text-xs mt-1 text-rose-400">Please try again later.</p>
        </div>
      ) : qrData ? (
        <div className="space-y-6 text-center">
          {/* QR Display Card */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-inner inline-block mx-auto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrData.qrCode}
              alt="Medical Emergency QR Code"
              className="w-56 h-56 mx-auto object-contain rounded-lg"
            />
            <p className="mt-3 text-xs font-bold text-slate-800 tracking-wide uppercase">
              {qrData.patientName}
            </p>
            <span className="text-[10px] text-teal-700 font-semibold bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              Verified Emergency Card
            </span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleDownload}
              className="py-2.5 px-4 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-600/20 flex items-center justify-center gap-2 transition-all"
            >
              <Download className="w-4 h-4" /> Download QR
            </button>
            <button
              onClick={handleCopy}
              className="py-2.5 px-4 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 flex items-center justify-center gap-2 transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" /> Copy URL
                </>
              )}
            </button>
          </div>

          {/* Direct Link */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <a
              href={qrData.emergencyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Preview Public Emergency View in New Tab
            </a>
          </div>
        </div>
      ) : null}
    </Modal>
  )
}

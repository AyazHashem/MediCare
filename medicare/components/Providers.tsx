"use client"

import React, { createContext, useContext, useState } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { SessionProvider } from "next-auth/react"
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react"

type ToastType = "success" | "error" | "info"

interface Toast {
  id: string
  type: ToastType
  message: string
  description?: string
}

interface ToastContextValue {
  showToast: (type: ToastType, message: string, description?: string) => void
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined)

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used within a Providers component")
  }
  return context
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 1000 * 60 * 3, // 3 minutes
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  )

  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = (type: ToastType, message: string, description?: string) => {
    const id = Math.random().toString(36).substring(2, 9)
    setToasts((prev) => [...prev, { id, type, message, description }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4500)
  }

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <ToastContext.Provider value={{ showToast }}>
          {children}

          {/* Toast Notification Container */}
          <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none px-4">
            {toasts.map((toast) => (
              <div
                key={toast.id}
                className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-xl backdrop-blur-md transition-all animate-in slide-in-from-bottom-5 duration-200 ${
                  toast.type === "success"
                    ? "bg-emerald-950/90 border-emerald-500/30 text-emerald-100"
                    : toast.type === "error"
                    ? "bg-rose-950/90 border-rose-500/30 text-rose-100"
                    : "bg-slate-900/90 border-slate-700 text-slate-100"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {toast.type === "success" && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  )}
                  {toast.type === "error" && (
                    <AlertCircle className="w-5 h-5 text-rose-400" />
                  )}
                  {toast.type === "info" && <Info className="w-5 h-5 text-sky-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm leading-tight">{toast.message}</p>
                  {toast.description && (
                    <p className="text-xs opacity-80 mt-1 leading-normal">
                      {toast.description}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="shrink-0 p-1 opacity-60 hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </ToastContext.Provider>
      </QueryClientProvider>
    </SessionProvider>
  )
}

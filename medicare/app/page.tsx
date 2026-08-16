import Link from "next/link"
import {
  HeartPulse,
  ScanLine,
  CalendarDays,
  ShieldAlert,
  Users,
  Pill,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Lock,
} from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-teal-500 selection:text-white">
      {/* Navigation */}
      <header className="border-b border-slate-800/80 bg-slate-950/60 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-slate-950 shadow-lg shadow-teal-500/20 font-bold">
              <HeartPulse className="w-6 h-6 text-slate-950" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-teal-300 bg-clip-text text-transparent">
              MediCore
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-slate-950 shadow-lg shadow-teal-500/25 transition-all hover:scale-[1.02]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-6 overflow-hidden">
        {/* Glow gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-teal-500/15 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[300px] bg-emerald-500/10 blur-[140px] rounded-full pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-300 text-xs font-semibold uppercase tracking-wider mb-6 animate-pulse">
            <Sparkles className="w-3.5 h-3.5" /> Next-Generation Medical Management
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.15]">
            Unified Clinical Care,{" "}
            <span className="bg-gradient-to-r from-teal-400 via-emerald-300 to-cyan-400 bg-clip-text text-transparent">
              Powered by AI Vision
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Centralized health records bridging doctors and patients. Scan physical
            prescriptions into active schedules, track medication adherence, and provide
            instant emergency responder QR access.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-semibold bg-gradient-to-r from-teal-500 to-emerald-400 text-slate-950 shadow-xl shadow-teal-500/25 hover:shadow-teal-500/40 hover:scale-105 transition-all flex items-center justify-center gap-2"
            >
              Start Free Account <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-base font-semibold bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-800 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              Sign In to Portal
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="py-16 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800/80 hover:border-teal-500/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ScanLine className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              AI Prescription Scanner
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Upload handwritten or printed physical prescriptions. Google Vision OCR
              extracts drug names, dosages, frequencies, and durations automatically.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800/80 hover:border-teal-500/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <CalendarDays className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              Interactive Adherence Grid
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Visual monthly calendar timeline. View active medication courses, scheduled
              daily intakes, and receive reminders for upcoming course completions.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800/80 hover:border-teal-500/40 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              Public Emergency QR Card
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              A high-contrast, zero-auth public emergency page readable by first
              responders with blood group, allergies, active meds, and emergency contacts.
            </p>
          </div>
        </div>
      </section>

      {/* Role Showcase */}
      <section className="py-16 px-6 max-w-7xl mx-auto border-t border-slate-800/60">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="p-8 rounded-3xl bg-gradient-to-br from-teal-950/30 to-slate-900 border border-teal-800/30">
            <div className="flex items-center gap-3 mb-4">
              <Users className="w-6 h-6 text-teal-400" />
              <h3 className="text-2xl font-bold text-white">For Doctors & Clinics</h3>
            </div>
            <p className="text-slate-400 text-sm mb-6">
              Full patient roster oversight, medication prescribing, clinical chart
              inspection, and report uploads with instant status syncing.
            </p>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-400" /> Assign and track patient caseloads
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-400" /> Alter or cancel medication regimens safely
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-400" /> Attach diagnostic lab & imaging records
              </li>
            </ul>
          </div>

          <div className="p-8 rounded-3xl bg-gradient-to-br from-emerald-950/30 to-slate-900 border border-emerald-800/30">
            <div className="flex items-center gap-3 mb-4">
              <Pill className="w-6 h-6 text-emerald-400" />
              <h3 className="text-2xl font-bold text-white">For Patients & Families</h3>
            </div>
            <p className="text-slate-400 text-sm mb-6">
              Complete ownership of medical history, active prescriptions, doctor
              contacts, and life-saving QR emergency cards.
            </p>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Always know which pill to take and when
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Generate printable emergency wallet cards
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> View past prescriptions and lab results
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900 py-8 px-6 text-center text-xs text-slate-500">
        <p>© 2026 MediCore Healthcare Systems. Secure & HIPAA compliant architecture.</p>
      </footer>
    </div>
  )
}

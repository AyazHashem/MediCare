import type { ParsedPrescription } from "@/types/scanner"

const DOSAGE_PATTERN = /\b\d+(?:\.\d+)?\s?(?:mg|mcg|g|ml|iu)\b/i
const EVERY_HOURS_PATTERN = /\bevery\s+(\d+)\s+hours?\b/i
const DURATION_PATTERN = /\bfor\s+(\d+)\s+days?\b/i

// Best-effort heuristic parser for OCR'd prescription text — not a medical NLP
// system. Frequency detection intentionally checks "day"/"daily" substrings
// rather than exact phrasing, since OCR output formatting is inconsistent.
function detectFrequency(rawText: string): string {
  const lower = rawText.toLowerCase()

  const everyHours = lower.match(EVERY_HOURS_PATTERN)
  if (everyHours) return `every ${everyHours[1]} hours`

  const hasDay = /\bday/.test(lower)
  if ((/\bqid\b/.test(lower) || /four times/.test(lower)) && hasDay) return "four times daily"
  if ((/\btid\b/.test(lower) || /three times/.test(lower)) && hasDay) return "three times daily"
  if ((/\bbid\b/.test(lower) || /twice/.test(lower)) && hasDay) return "twice daily"
  if ((/\bqd\b/.test(lower) || /\bod\b/.test(lower) || /once/.test(lower)) && hasDay) {
    return "once daily"
  }

  return ""
}

function extractDrugName(firstLine: string, dosageMatch: string | null): string {
  if (dosageMatch && firstLine.includes(dosageMatch)) {
    const beforeDosage = firstLine.slice(0, firstLine.indexOf(dosageMatch)).trim()
    // Dosage sitting at the very start of the line (OCR order varies) would
    // otherwise yield an empty drug name — fall back to the full line.
    return beforeDosage || firstLine.trim()
  }

  return firstLine.trim()
}

export function parseRxText(rawText: string): ParsedPrescription {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  const firstLine = lines[0] ?? ""

  const dosageMatch = rawText.match(DOSAGE_PATTERN)?.[0] ?? null
  const dosage = dosageMatch ?? ""
  const drugName = extractDrugName(firstLine, dosageMatch)
  const frequency = detectFrequency(rawText)

  const durationMatch = rawText.match(DURATION_PATTERN)
  const durationDays = durationMatch ? Number(durationMatch[1]) : null

  const startDate = new Date()
  const endDate = durationDays
    ? new Date(startDate.getTime() + durationDays * 24 * 60 * 60 * 1000)
    : null

  return { drugName, dosage, frequency, durationDays, startDate, endDate, rawText }
}

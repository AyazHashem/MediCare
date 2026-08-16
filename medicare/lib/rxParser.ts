import { ParsedPrescription } from "@/types/scanner"

export function parseRxText(rawText: string): ParsedPrescription {
  const lines = rawText
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  let drugName = "Prescribed Medication"
  let dosage = "1 tablet"
  let frequency = "Once daily"
  let durationDays: number | null = null

  // Common dosage patterns like 500mg, 10 mg, 250mcg, 5ml, 20IU
  const dosageRegex = /\b(\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|units?|tablets?|capsules?|drops?))\b/i
  const dosageMatch = rawText.match(dosageRegex)
  if (dosageMatch) {
    dosage = dosageMatch[1].trim()
  }

  // Duration patterns like "for 7 days", "10 days", "2 weeks", "1 month"
  const durationRegex = /\b(?:for\s+)?(\d+)\s*(days?|weeks?|months?)\b/i
  const durationMatch = rawText.match(durationRegex)
  if (durationMatch) {
    const amount = parseInt(durationMatch[1], 10)
    const unit = durationMatch[2].toLowerCase()
    if (unit.startsWith("day")) {
      durationDays = amount
    } else if (unit.startsWith("week")) {
      durationDays = amount * 7
    } else if (unit.startsWith("month")) {
      durationDays = amount * 30
    }
  }

  // Frequency patterns
  const frequencyPatterns: Array<{ regex: RegExp; value: string }> = [
    { regex: /\b1-0-1\b/i, value: "Twice daily (Morning & Night)" },
    { regex: /\b1-1-1\b/i, value: "Three times daily (Morning, Noon & Night)" },
    { regex: /\b1-0-0\b/i, value: "Once daily in the Morning" },
    { regex: /\b0-0-1\b/i, value: "Once daily at Bedtime" },
    { regex: /\b0-1-0\b/i, value: "Once daily at Noon" },
    { regex: /\b(?:twice\s+a?\s*day|twice\s+daily|bid|b\.i\.d\.)\b/i, value: "Twice daily" },
    { regex: /\b(?:three\s+times\s+a?\s*day|thrice\s+daily|tid|t\.i\.d\.)\b/i, value: "Three times daily" },
    { regex: /\b(?:four\s+times\s+a?\s*day|qid|q\.i\.d\.)\b/i, value: "Four times daily" },
    { regex: /\b(?:once\s+a?\s*day|once\s+daily|od|o\.d\.|qd|q\.d\.)\b/i, value: "Once daily" },
    { regex: /\b(?:every\s+(\d+)\s+hours?|q(\d+)h)\b/i, value: "Every 8 hours" },
    { regex: /\b(?:as\s+needed|prn|p\.r\.n\.)\b/i, value: "As needed (PRN)" },
  ]

  for (const pattern of frequencyPatterns) {
    if (pattern.regex.test(rawText)) {
      frequency = pattern.value
      break
    }
  }

  // Drug name heuristics
  // Look for lines after "Rx" or starting with "Tab.", "Cap.", "Syr.", "Inj."
  const prefixRegex = /^(?:rx|tab|cap|syr|inj|tablets?|capsules?|syrup)[\s.:-]+([A-Za-z0-9\s-]+)/i
  let foundDrug = false

  for (const line of lines) {
    const match = line.match(prefixRegex)
    if (match && match[1].trim().length > 2) {
      // Clean up matched line (remove dosage from name if present)
      drugName = match[1].replace(dosageRegex, "").trim()
      foundDrug = true
      break
    }
  }

  // If no prefix found, look for common pharmaceutical words or first prominent capitalized line
  if (!foundDrug) {
    const knownDrugs = [
      "Amoxicillin",
      "Azithromycin",
      "Augmentin",
      "Paracetamol",
      "Acetaminophen",
      "Ibuprofen",
      "Metformin",
      "Atorvastatin",
      "Omeprazole",
      "Pantoprazole",
      "Esomeprazole",
      "Lisinopril",
      "Losartan",
      "Amlodipine",
      "Cetirizine",
      "Fexofenadine",
      "Montelukast",
      "Ciprofloxacin",
      "Doxycycline",
      "Metoprolol",
      "Levothyroxine",
    ]

    for (const drug of knownDrugs) {
      if (new RegExp(`\\b${drug}\\b`, "i").test(rawText)) {
        drugName = drug
        foundDrug = true
        break
      }
    }

    if (!foundDrug && lines.length > 0) {
      // Use the first substantial non-header line as the drug name
      const candidate = lines.find(
        (l) =>
          !/^(doctor|patient|date|clinic|hospital|prescription|rx|dr\.)/i.test(l) &&
          l.length > 3 &&
          l.length < 50
      )
      if (candidate) {
        drugName = candidate.replace(dosageRegex, "").trim()
      }
    }
  }

  const startDate = new Date()
  let endDate: Date | null = null
  if (durationDays && durationDays > 0) {
    endDate = new Date(startDate)
    endDate.setDate(endDate.getDate() + durationDays)
  }

  return {
    drugName: drugName || "Prescription Medication",
    dosage: dosage || "As directed",
    frequency: frequency || "Daily",
    durationDays: durationDays ?? 7,
    startDate,
    endDate,
    rawText,
  }
}

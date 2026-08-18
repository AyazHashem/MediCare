import Box from "@mui/material/Box"
import LinearProgress from "@mui/material/LinearProgress"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { MedicationWithDoctor } from "@/types"
import { MedicationCard } from "./MedicationCard"

const STATUS_ORDER: Record<MedicationWithDoctor["status"], number> = {
  ACTIVE: 0,
  CANCELLED: 1,
  COMPLETED: 2,
}

// Real, honest metric — active-course count over total-ever-prescribed
// count. Not a per-dose adherence percentage: the schema has no per-dose
// log, so that number would be fabricated. See the plan's explicit scope
// decision for this dashboard.
export function getMedicationStats(medications: MedicationWithDoctor[]) {
  const active = medications.filter((m) => m.status === "ACTIVE").length
  const sorted = [...medications].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status])
  return { active, total: medications.length, sorted }
}

interface MedicationListProps {
  medications: MedicationWithDoctor[]
  onEdit?: (medication: MedicationWithDoctor) => void
}

export function MedicationList({ medications, onEdit }: MedicationListProps) {
  const { active, total, sorted } = getMedicationStats(medications)

  if (total === 0) {
    return (
      <Typography color="text.secondary">
        No medications on file yet.
      </Typography>
    )
  }

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "baseline", mb: 0.5 }}>
        <Typography variant="body2" color="text.secondary">
          {active} of {total} medications active
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={total === 0 ? 0 : (active / total) * 100}
        sx={{ mb: 2, height: 6, borderRadius: 3 }}
      />
      <Stack spacing={1.5}>
        {sorted.map((medication) => (
          <MedicationCard key={medication.id} medication={medication} onEdit={onEdit} />
        ))}
      </Stack>
    </Box>
  )
}

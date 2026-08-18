import EditIcon from "@mui/icons-material/Edit"
import Chip from "@mui/material/Chip"
import IconButton from "@mui/material/IconButton"
import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { MedicationWithDoctor } from "@/types"

const STATUS_COLOR: Record<MedicationWithDoctor["status"], "success" | "default" | "error"> = {
  ACTIVE: "success",
  COMPLETED: "default",
  CANCELLED: "error",
}

interface MedicationCardProps {
  medication: MedicationWithDoctor
  onEdit?: (medication: MedicationWithDoctor) => void
}

export function MedicationCard({ medication, onEdit }: MedicationCardProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "flex-start", mb: 0.5 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
          {medication.name}
        </Typography>
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Chip
            size="small"
            label={medication.status.charAt(0) + medication.status.slice(1).toLowerCase()}
            color={STATUS_COLOR[medication.status]}
          />
          {onEdit && (
            <IconButton size="small" onClick={() => onEdit(medication)} aria-label="Edit medication">
              <EditIcon fontSize="small" />
            </IconButton>
          )}
        </Stack>
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {medication.dosage} · {medication.frequency}
      </Typography>
      {medication.instructions && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {medication.instructions}
        </Typography>
      )}
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
        Prescribed by Dr. {medication.doctor.firstName} {medication.doctor.lastName}
      </Typography>
    </Paper>
  )
}

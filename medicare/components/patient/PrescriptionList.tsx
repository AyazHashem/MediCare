import ReceiptLongIcon from "@mui/icons-material/ReceiptLong"
import ListItem from "@mui/material/ListItem"
import ListItemIcon from "@mui/material/ListItemIcon"
import ListItemText from "@mui/material/ListItemText"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { PrescriptionWithDoctor } from "@/hooks/usePrescriptions"

// Read-only — prescriptions are created via the scanner confirm flow (F4)
// or by a doctor's direct entry there; this list is for reviewing history,
// not editing it.
export function PrescriptionList({ prescriptions }: { prescriptions: PrescriptionWithDoctor[] }) {
  if (prescriptions.length === 0) {
    return <Typography color="text.secondary">No prescriptions on file yet.</Typography>
  }

  return (
    <Stack spacing={1}>
      {prescriptions.map((prescription) => (
        <ListItem key={prescription.id} disableGutters divider sx={{ px: 0 }}>
          <ListItemIcon sx={{ minWidth: 40 }}>
            <ReceiptLongIcon color="action" />
          </ListItemIcon>
          <ListItemText
            primary={`Dr. ${prescription.doctor.firstName} ${prescription.doctor.lastName} · ${prescription.doctor.specialization}`}
            secondary={
              <>
                {new Date(prescription.issuedAt).toLocaleDateString()}
                {prescription.notes ? ` · ${prescription.notes}` : ""}
              </>
            }
          />
        </ListItem>
      ))}
    </Stack>
  )
}

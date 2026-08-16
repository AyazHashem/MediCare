import DescriptionIcon from "@mui/icons-material/Description"
import Chip from "@mui/material/Chip"
import ListItem from "@mui/material/ListItem"
import ListItemIcon from "@mui/material/ListItemIcon"
import ListItemText from "@mui/material/ListItemText"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { MedicalReport } from "@prisma/client"

const TYPE_LABEL: Record<MedicalReport["type"], string> = {
  LAB: "Lab",
  IMAGING: "Imaging",
  CONSULTATION: "Consultation",
  OTHER: "Other",
}

export function ReportViewer({ reports }: { reports: MedicalReport[] }) {
  if (reports.length === 0) {
    return <Typography color="text.secondary">No reports on file yet.</Typography>
  }

  return (
    <Stack spacing={1}>
      {reports.map((report) => (
        <ListItem key={report.id} disableGutters divider sx={{ px: 0 }}>
          <ListItemIcon sx={{ minWidth: 40 }}>
            <DescriptionIcon color="action" />
          </ListItemIcon>
          <ListItemText
            primary={
              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                  {report.title}
                </Typography>
                <Chip label={TYPE_LABEL[report.type]} size="small" />
              </Stack>
            }
            secondary={
              <>
                {new Date(report.reportedAt).toLocaleDateString()}
                {report.notes ? ` · ${report.notes}` : ""}
              </>
            }
          />
        </ListItem>
      ))}
    </Stack>
  )
}

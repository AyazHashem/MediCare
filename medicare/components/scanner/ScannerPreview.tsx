import Paper from "@mui/material/Paper"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"
import type { ParsedPrescription } from "@/types"

export function ScannerPreview({ parsed }: { parsed: ParsedPrescription }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, bgcolor: "background.default" }}>
      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
        Text read from the image
      </Typography>
      <Stack spacing={0.5}>
        <Typography variant="body2">
          <strong>Drug:</strong> {parsed.drugName || "Not detected"}
        </Typography>
        <Typography variant="body2">
          <strong>Dosage:</strong> {parsed.dosage || "Not detected"}
        </Typography>
        <Typography variant="body2">
          <strong>Frequency:</strong> {parsed.frequency || "Not detected"}
        </Typography>
      </Stack>
      <Typography
        variant="caption"
        color="text.secondary"
        component="pre"
        sx={{ mt: 1.5, whiteSpace: "pre-wrap", fontFamily: "monospace" }}
      >
        {parsed.rawText}
      </Typography>
    </Paper>
  )
}

"use client"

import UploadFileIcon from "@mui/icons-material/UploadFile"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import CircularProgress from "@mui/material/CircularProgress"
import Typography from "@mui/material/Typography"
import { useRef } from "react"

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,image/tiff"

interface ScannerUploadProps {
  isScanning: boolean
  onFileSelected: (file: File) => void
}

export function ScannerUpload({ isScanning, onFileSelected }: ScannerUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <Box
      sx={{
        border: "2px dashed",
        borderColor: "divider",
        borderRadius: 2,
        p: 6,
        textAlign: "center",
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFileSelected(file)
          e.target.value = ""
        }}
      />

      {isScanning ? (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <CircularProgress />
          <Typography color="text.secondary">Reading the prescription…</Typography>
        </Box>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
          <UploadFileIcon sx={{ fontSize: 40, color: "text.secondary" }} />
          <Typography color="text.secondary">
            Upload a photo of a prescription to extract the medication details automatically.
          </Typography>
          <Button variant="contained" onClick={() => inputRef.current?.click()}>
            Choose image
          </Button>
        </Box>
      )}
    </Box>
  )
}

import { createTheme } from "@mui/material/styles"

// Palette and type system ported from the CareNexus design reference
// (Prototype/src/index.css, Prototype/src/imports/pasted_text/carenexus-dashboard.md).
// Standardized here per the implementation plan's theme decision — see
// BACKEND.md's Frontend Guidelines for the one-line note this file supersedes.
// Fonts are loaded via next/font/google in app/layout.tsx, which exposes
// them as the CSS variables referenced below (--font-display, --font-body).
const DISPLAY_FONT = "var(--font-display), system-ui, sans-serif"
const BODY_FONT = "var(--font-body), system-ui, -apple-system, sans-serif"

export const theme = createTheme({
  palette: {
    primary: { main: "#0E7C6B" },
    secondary: { main: "#E1A32E" },
    error: { main: "#C62B2B" },
    background: { default: "#F4F7F5", paper: "#FFFFFF" },
    text: { primary: "#0F2E27", secondary: "#4E6C61" },
  },
  typography: {
    fontFamily: BODY_FONT,
    h1: { fontFamily: DISPLAY_FONT },
    h2: { fontFamily: DISPLAY_FONT },
    h3: { fontFamily: DISPLAY_FONT },
    h4: { fontFamily: DISPLAY_FONT },
    h5: { fontFamily: DISPLAY_FONT },
    h6: { fontFamily: DISPLAY_FONT },
  },
  shape: { borderRadius: 8 },
})

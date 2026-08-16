import type { Metadata } from "next"
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google"
import { Providers } from "./providers"
import "./globals.css"

const displayFont = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
})

const bodyFont = Instrument_Sans({
  variable: "--font-body",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "MediCore",
  description: "Centralized medical information for patients and doctors.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

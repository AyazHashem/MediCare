# MediCore — Backend Documentation
> For frontend developers and AI agents. Read this before building any UI, adding features, or debugging.

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Database Schema](#database-schema)
5. [Authentication](#authentication)
6. [API Reference](#api-reference)
7. [Types](#types)
8. [Environment Variables](#environment-variables)
9. [Key Design Decisions](#key-design-decisions)
10. [Frontend Guidelines](#frontend-guidelines)
11. [Adding New Features](#adding-new-features)

---

## Project Overview

MediCore is a centralized medical information system with two user roles: **doctors** and **patients**.

- Patients can view their active medications, past prescriptions, medical reports, and medical profile. They also have a QR code for emergency services.
- Doctors can manage their assigned patients, prescribe and alter medication courses, and upload medical reports.
- One patient may be seeing many doctors; one doctor may advise multiple patients (many-to-many).
- A **prescription scanner** reads physical prescription images via Google Cloud Vision and parses them into structured medication records.
- A **QR code** encodes a link to a public emergency page for each patient containing critical medical information readable by emergency services without login.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Auth | NextAuth.js v5 (beta) with Credentials provider |
| Styling | Material UI (MUI) v5 |
| Validation | Zod |
| OCR | Google Cloud Vision API |
| QR Generation | `qrcode` npm package |
| Password Hashing | bcryptjs |
| Data Fetching (client) | TanStack React Query v5 |

---

## Project Structure

```
medicore/
├── prisma/
│   ├── schema.prisma         # All DB models
│   └── migrations/           # Auto-generated migrations
├── public/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx        # Shared dashboard layout (sidebar/navbar)
│   │   ├── patient/
│   │   │   ├── page.tsx      # Patient self-view dashboard
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       ├── medications/page.tsx
│   │   │       ├── reports/page.tsx
│   │   │       └── prescriptions/page.tsx
│   │   ├── doctor/
│   │   │   ├── page.tsx
│   │   │   └── patients/page.tsx
│   │   ├── calendar/page.tsx
│   │   └── scanner/page.tsx
│   ├── emergency/
│   │   └── [id]/page.tsx     # PUBLIC page — no login required
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── patients/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       ├── route.ts
│   │   │       ├── medications/route.ts
│   │   │       ├── reports/route.ts
│   │   │       ├── prescriptions/route.ts
│   │   │       ├── medical-profile/route.ts
│   │   │       └── qr/route.ts
│   │   ├── doctors/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       ├── route.ts
│   │   │       └── verify/route.ts   # PATCH, ADMIN only — approve a doctor
│   │   ├── medications/
│   │   │   ├── route.ts
│   │   │   └── [id]/route.ts
│   │   ├── calendar/route.ts
│   │   ├── emergency/[token]/route.ts
│   │   └── scanner/route.ts
│   ├── layout.tsx            # Root layout — ThemeProvider + SessionProvider
│   ├── page.tsx              # Landing → redirects to /login
│   └── globals.css
├── components/
│   ├── patient/
│   ├── doctor/
│   ├── calendar/
│   └── scanner/
├── lib/
│   ├── prisma.ts             # Prisma singleton
│   ├── auth.ts               # NextAuth config
│   ├── gcv.ts                # Google Cloud Vision wrapper
│   ├── rxParser.ts           # Regex prescription parser
│   ├── theme.ts              # MUI theme
│   └── utils.ts              # Shared helpers
├── hooks/
│   ├── usePatient.ts
│   ├── useMedications.ts
│   ├── useCalendar.ts
│   └── useScanner.ts
├── types/
│   ├── index.ts              # Re-exports all types
│   ├── patient.ts
│   ├── doctor.ts
│   ├── medication.ts
│   ├── scanner.ts
│   ├── emergency.ts
│   └── next-auth.d.ts        # NextAuth session type augmentation
├── middleware.ts             # Route protection
├── prisma.config.ts          # Prisma 7 datasource config
├── AGENTS.md
└── .env.local
```

---

## Database Schema

### Enums

```prisma
enum Role              { ADMIN | DOCTOR | PATIENT }
enum MedicationStatus  { ACTIVE | COMPLETED | CANCELLED }
enum ReportType        { LAB | IMAGING | CONSULTATION | OTHER }
```

### Models

#### User
Base authentication record. Every person in the system is a User first.

| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | Primary key |
| email | String | Unique |
| password | String | bcrypt hashed |
| role | Role | DOCTOR or PATIENT |
| createdAt | DateTime | |
| updatedAt | DateTime | |

Relations: `doctor?`, `patient?`, `accounts[]`, `sessions[]`

#### Doctor
| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | Primary key |
| userId | String | FK → User (unique) |
| firstName | String | |
| lastName | String | |
| specialization | String | |
| licenseNumber | String | Unique |
| phoneNumber | String? | Optional |

Relations: `user`, `patients[]` (DoctorPatient), `assignedMedications[]`, `prescriptions[]`

#### Patient
| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | Primary key |
| userId | String | FK → User (unique) |
| firstName | String | |
| lastName | String | |
| dateOfBirth | DateTime | |
| phoneNumber | String? | |
| address | String? | |

Relations: `user`, `doctors[]` (DoctorPatient), `medications[]`, `reports[]`, `prescriptions[]`, `medicalProfile?`

#### DoctorPatient (junction)
Many-to-many between Doctor and Patient.

| Field | Type | Notes |
|---|---|---|
| doctorId | String | Composite PK |
| patientId | String | Composite PK |
| assignedAt | DateTime | |

#### Medication
| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | |
| patientId | String | FK → Patient |
| doctorId | String | FK → Doctor |
| name | String | Drug name |
| dosage | String | e.g. "500mg" |
| frequency | String | e.g. "twice daily" |
| instructions | String? | e.g. "take with food" |
| startDate | DateTime | |
| endDate | DateTime? | Null = indefinite |
| status | MedicationStatus | Default: ACTIVE |
| fromScan | Boolean | True if added via scanner |

#### Prescription
Stores the physical prescription record (from scanner or manual entry).

| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | |
| patientId | String | FK → Patient |
| doctorId | String | FK → Doctor |
| fileUrl | String? | Uploaded scan image URL |
| rawText | String? | Raw OCR output from GCV |
| notes | String? | |
| issuedAt | DateTime | |

#### MedicalReport
| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | |
| patientId | String | FK → Patient |
| title | String | |
| type | ReportType | LAB, IMAGING, etc. |
| fileUrl | String? | |
| notes | String? | |
| reportedAt | DateTime | |

#### MedicalProfile
Critical info used for QR emergency card.

| Field | Type | Notes |
|---|---|---|
| id | String (cuid) | |
| patientId | String | Unique FK → Patient |
| bloodGroup | String? | e.g. "A+" |
| allergies | String[] | Array of allergy strings |
| chronicConditions | String[] | |
| hereditaryDiseases | String[] | |
| emergencyContact | String? | Contact name |
| emergencyPhone | String? | Contact phone |

---

## Authentication

- **Provider:** Credentials (email + password)
- **Strategy:** JWT (not database sessions)
- **Library:** NextAuth v5 beta (`next-auth@beta`)
- **Adapter:** `@auth/prisma-adapter`

### Session Shape
After login, the JWT session contains:
```ts
session.user = {
  id: string       // User.id
  email: string
  role: string     // "DOCTOR" | "PATIENT"
}
```

This is augmented in `types/next-auth.d.ts`. Always use `session.user.role` for access control in components.

### Route Protection
`middleware.ts` protects all routes at the edge:
- Unauthenticated users → redirected to `/login`
- Authenticated users on auth pages → redirected to `/patient`
- `/emergency/[id]` is **excluded** from protection — it is fully public

### Getting the session on the client
```ts
import { useSession } from "next-auth/react"

const { data: session } = useSession()
const role = session?.user?.role  // "DOCTOR" | "PATIENT"
```

### Getting the session on the server (in API routes or server components)
```ts
import { auth } from "@/lib/auth"

const session = await auth()
if (!session?.user) return // unauthorized
```

---

## API Reference

All API routes are under `/app/api/`. All protected routes require a valid session cookie. Responses are JSON.

### Auth
| Method | Route | Auth | Description |
|---|---|---|---|
| GET/POST | `/api/auth/[...nextauth]` | No | NextAuth handler |

### Patients
| Method | Route | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/patients` | Yes | DOCTOR | List all patients |
| POST | `/api/patients` | No | — | Register new patient |
| GET | `/api/patients/[id]` | Yes | Any | Get patient detail |
| PATCH | `/api/patients/[id]` | Yes | Any | Update patient |
| DELETE | `/api/patients/[id]` | Yes | DOCTOR (assigned) | Deactivate patient (soft delete — sets `deactivatedAt`, preserves history) |
| GET | `/api/patients/[id]/medications` | Yes | Any | Patient medications |
| GET | `/api/patients/[id]/reports` | Yes | Any | Patient reports |
| POST | `/api/patients/[id]/reports` | Yes | DOCTOR | Add report |
| GET | `/api/patients/[id]/prescriptions` | Yes | Any | Patient prescriptions |
| POST | `/api/patients/[id]/prescriptions` | Yes | DOCTOR | Add prescription |
| GET | `/api/patients/[id]/medical-profile` | Yes | Any | Get medical profile |
| POST | `/api/patients/[id]/medical-profile` | Yes | Any | Create medical profile |
| PATCH | `/api/patients/[id]/medical-profile` | Yes | Any | Update medical profile |
| GET | `/api/patients/[id]/qr` | Yes | Any | Generate QR code (base64 PNG), keyed on a revocable `emergencyToken`, not `Patient.id` |
| POST | `/api/patients/[id]/qr` | Yes | Any | Rotate the emergency token, invalidating any previously issued QR/link |

### Doctors
| Method | Route | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/doctors` | Yes | Any | List all doctors |
| POST | `/api/doctors` | No | — | Register new doctor |
| GET | `/api/doctors/[id]` | Yes | Any | Get doctor detail |
| PATCH | `/api/doctors/[id]` | Yes | DOCTOR | Update doctor |
| DELETE | `/api/doctors/[id]` | Yes | DOCTOR | Delete doctor (409 if the doctor has existing medication/prescription history) |
| PATCH | `/api/doctors/[id]/verify` | Yes | ADMIN | Approve a doctor (`isVerified: true`) — required before the doctor can list patients or prescribe/report |

### Medications
| Method | Route | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/api/medications` | Yes | Any | List medications (role-filtered) |
| POST | `/api/medications` | Yes | DOCTOR | Assign new medication |
| PATCH | `/api/medications/[id]` | Yes | DOCTOR | Alter medication |
| DELETE | `/api/medications/[id]` | Yes | DOCTOR | Soft-cancel medication |

### Calendar
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/calendar?month=YYYY-MM` | Yes | Medications grouped by date |

**Response shape:**
```ts
{
  "2024-01-15": [ ...medications ],
  "2024-01-16": [ ...medications ],
}
```

### Scanner
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/scanner` | Yes | Upload image → returns parsed Rx |
| PUT | `/api/scanner` | Yes | Confirm parsed Rx → saves to DB |

**POST body:** `FormData` with field `image` (JPEG, PNG, WEBP, or TIFF)

**POST response:**
```ts
{
  success: boolean,
  parsed: {
    drugName: string,
    dosage: string,
    frequency: string,
    durationDays: number | null,
    startDate: Date,
    endDate: Date | null,
    rawText: string
  }
}
```

**PUT body:** `doctorId` is intentionally absent — the prescribing doctor is always derived server-side from the session via `requireDoctorAssignment`, never trusted from the client. Requires the caller be an assigned, `isVerified` doctor.
```ts
{
  patientId: string,
  parsedData: {
    drugName: string,
    dosage: string,
    frequency: string,
    startDate: string,
    endDate: string | null,
    rawText: string
  }
}
```

### Emergency (Public)
| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/emergency/[token]` | **No** | Returns critical patient data for emergency services. Keyed on `Patient.emergencyToken`, not `Patient.id` — rate-limited to 20 requests/minute per IP. |

**Response shape:**
```ts
{
  name: string,
  dateOfBirth: Date,
  bloodGroup: string,
  allergies: string[],
  chronicConditions: string[],
  hereditaryDiseases: string[],
  emergencyContact: string | null,
  emergencyPhone: string | null,
  activeMedications: {
    name: string,
    dosage: string,
    frequency: string,
    instructions: string | null,
    prescribedBy: string,
    specialty: string,
    endDate: Date | null
  }[]
}
```

---

## Types

All types are in `types/` and re-exported from `types/index.ts`.

```ts
import type { PatientFull, MedicationWithDoctor, EmergencyPayload } from "@/types"
```

Key types:

```ts
// patient.ts
PatientWithUser
PatientWithDoctors
PatientFull           // includes doctors, medications, reports, prescriptions

// doctor.ts
DoctorWithUser
DoctorWithPatients

// medication.ts
MedicationWithDoctor
MedicationWithPatient
CalendarEntry         // { [date: string]: MedicationWithPatient[] }

// scanner.ts
ParsedPrescription
ScanResult
ScanConfirmPayload

// emergency.ts
EmergencyMedication
EmergencyPayload
QRResponse            // { qrCode: string, emergencyUrl: string, patientName: string }
```

---

## Environment Variables

Add these to `.env.local`:

```env
# Database
DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/medicore"

# NextAuth
NEXTAUTH_SECRET="your-secret-here"         # generate with: openssl rand -base64 32
NEXTAUTH_URL="http://localhost:3000"

# Google Cloud Vision
GOOGLE_CLOUD_KEYFILE_PATH="./google-credentials.json"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

`google-credentials.json` must be in the root directory and must **never** be committed to git.

---

## Key Design Decisions

### Soft deletes on medications
Medications are never hard-deleted. `DELETE /api/medications/[id]` sets `status: "CANCELLED"`. This preserves medical history. When querying active medications always filter by `status: "ACTIVE"`.

### fromScan flag
`Medication.fromScan = true` means the medication was added via the prescription scanner, not manually by a doctor. Useful for audit trails and displaying provenance in the UI.

### JWT over database sessions
NextAuth is configured with `strategy: "jwt"` meaning sessions are stored in cookies, not the database. The `Session` and `Account` Prisma models are still required by the adapter but session lookups don't hit the database on every request.

### Role-filtered queries
API routes serving both doctors and patients use role-based `where` clauses to filter Prisma queries. Doctors see data across their assigned patients; patients see only their own data. Never trust role from the request body — always read it from `session.user.role`.

### DoctorPatient junction
Before a doctor can assign medications to a patient, a `DoctorPatient` record must exist. The `POST /api/medications` route enforces this check. The frontend must provide a way to create this relationship (assign a doctor to a patient or vice versa).

### Emergency page is fully public
`/emergency/[token]` and `GET /api/emergency/[token]` require no authentication. This is intentional — emergency services need access without logging in. The data returned is scoped to only what is medically necessary. The route is keyed on `Patient.emergencyToken` (a revocable UUID), not `Patient.id`, and is rate-limited — an internal database id would be a permanent, non-revocable, enumerable identifier for unauthenticated PHI access.

### Prisma 7 config
Prisma 7 no longer accepts `url` in `schema.prisma`. The database URL lives in `prisma.config.ts` at the root. Do not move it back into the schema.

### QR code points to a URL, not raw data
The QR code encodes `${NEXT_PUBLIC_APP_URL}/emergency/${emergencyToken}` — a URL, not the raw JSON, and keyed on the rotatable token rather than `patientId`. This means emergency services get a clean, readable web page rather than a raw data dump. The frontend team must build `/emergency/[token]/page.tsx` as a clean, print-friendly, no-login page.

### Doctor verification gate
`Doctor.isVerified` defaults to `false` on registration. An `ADMIN`-role account must call `PATCH /api/doctors/[id]/verify` before that doctor can list patients (`GET /api/patients`) or create medications/prescriptions/reports. There is no admin console yet — approve via Prisma Studio or the endpoint directly with an ADMIN session. This is a minimal-viable stand-in for real medical-license verification, scoped for a class project rather than production use.

---

## Frontend Guidelines

### MUI Theme
The MUI theme is defined in `lib/theme.ts`, built around the CareNexus design reference's full palette (primary teal `#0E7C6B`, secondary/attention `#E1A32E`, emergency-only error `#C62B2B`). Always use theme tokens (`primary.main`, `text.secondary`, etc.) rather than hardcoded hex values in components.

### Providers
`app/layout.tsx` wraps the app in:
- `SessionProvider` (NextAuth) — required for `useSession()` to work client-side
- `AppRouterCacheProvider` (MUI) — required for MUI SSR with App Router
- `ThemeProvider` (MUI) — provides the theme
- `CssBaseline` (MUI) — resets browser styles

### Route groups
- `(auth)` — login and register pages, no sidebar
- `(dashboard)` — all authenticated pages, shared sidebar layout via `layout.tsx`
- `emergency/` — outside both groups, fully public, no layout chrome

### Accessing the session in components
```ts
// Client component
"use client"
import { useSession } from "next-auth/react"
const { data: session } = useSession()

// Server component
import { auth } from "@/lib/auth"
const session = await auth()
```

### Role-based UI
Use `session.user.role` to conditionally show/hide UI elements. `RoleGuard` can be built as a wrapper component. Never rely solely on UI hiding for security — the API routes enforce role checks independently.

### React Query setup
TanStack React Query is installed. Wrap the app in a `QueryClientProvider` — add this to `app/layout.tsx` or a dedicated `providers.tsx` client component. Hooks should be built in the `hooks/` directory.

### Key pages still to build
| Page | Route | Notes |
|---|---|---|
| Login | `/login` | Email + password form → `signIn()` |
| Register | `/register` | Separate flows for doctor and patient |
| Patient dashboard | `/patient` | Self-view: medications, reports, QR code |
| Patient detail | `/patient/[id]` | Doctor view of a patient |
| Doctor dashboard | `/doctor` | List of assigned patients |
| Calendar | `/calendar` | MUI date grid with medication indicators |
| Scanner | `/scanner` | Upload → preview → confirm flow |
| Emergency | `/emergency/[id]` | **Public**, no login, print-friendly |

---

## Adding New Features

1. **Schema change** → edit `prisma/schema.prisma` → run `npx prisma migrate dev --name <name>`
2. **New API route** → add file under `app/api/` → always validate with Zod, always check `session.user.role`
3. **New type** → add to appropriate file in `types/` → re-export from `types/index.ts`
4. **New hook** → add to `hooks/` using TanStack React Query patterns
5. **Never** put business logic in components — keep it in API routes and lib files
6. **Never** trust client-sent role or id for authorization — always derive from `session`

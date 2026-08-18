# MediCore — Field Bounds & Manual QA Checklist

Reference doc for local manual testing. Field bounds are pulled directly from the Zod schemas and DB constraints in `medicare/`; re-derive from source if the code changes, since this file won't auto-update. Known gaps reference findings from the 2026-08-16 five-lane audit ("MediCore Diagnostic") — documented, intentionally not fixed (course project, not production).

## Field bounds

### Shared validators (`lib/utils.ts`)
- **Phone number** — regex `^[+]?[()\d\s-]{7,20}$` *and* at least 7 actual digits. `+1 (555) 123-4567` passes; `123456` (6 digits) fails; letters fail outright.
- **Date strings** (DOB, start/end dates, issuedAt, reportedAt) — only checked via `Date.parse()` succeeding. No range check anywhere — a DOB of 1800 or 2099, or a medication start date decades off, all pass. `endDate ≥ startDate` is **not** checked by Zod on create or update, only by the DB CHECK constraint added in Phase E (audit finding **db-5**) — a bad date order fails as a raw 500, not a friendly form message.

### Patient registration
| Field | Bound |
|---|---|
| email | valid email format, must be unique |
| password | min 6 chars, no max, no complexity rule |
| firstName / lastName | min 1 char |
| dateOfBirth | any parseable date (no past/future range check) |
| phoneNumber | optional; if present, must pass the phone regex |
| address | optional, unbounded string |

### Doctor registration
Same email/password/name rules, plus:
- `specialization` — min 1 char, free text
- `licenseNumber` — min 1 char, must be unique
- `phoneNumber` — optional, same regex

### Profile edits (patient PATCH / doctor PATCH)
All fields optional; same per-field rules as registration (firstName/lastName min 1, phone regex, specialization min 1 for doctors).

### Medical profile
- `bloodGroup` — must be exactly one of `A+ A- B+ B- AB+ AB- O+ O-` (enum, case-sensitive)
- `allergies`, `chronicConditions`, `hereditaryDiseases` — arrays of free-text strings, no length cap on the array or each string
- `emergencyContact` — optional free text
- `emergencyPhone` — optional, same phone regex

### Medication (create, doctor-only)
- `name`, `dosage`, `frequency` — min 1 char at the API layer, **and** the DB additionally rejects whitespace-only values (`"   "` passes Zod's `.min(1)` but is rejected by the DB CHECK constraint — a raw error, not a form message)
- `instructions` — optional, unbounded
- `startDate` — required, any parseable date
- `endDate` — optional/nullable, any parseable date, must be `≥ startDate` at the DB level only
- Update (PATCH) — same rules, all fields optional; also accepts `status`, exactly `ACTIVE`, `COMPLETED`, or `CANCELLED`

### Medical report
- `title` — min 1 char
- `type` — enum: `LAB`, `IMAGING`, `CONSULTATION`, `OTHER`
- `fileUrl`, `notes` — optional, unbounded
- `reportedAt` — required, any parseable date

### Prescription (manual create, distinct from scanner flow)
- `fileUrl`, `rawText`, `notes` — all optional, unbounded
- `issuedAt` — required, any parseable date

### Scanner upload
- File type — must be exactly `image/jpeg`, `image/png`, `image/webp`, or `image/tiff` (checked by MIME type, not extension)
- File size — **no cap enforced anywhere in the app code**; only whatever Next.js/infra allows through by default
- Confirm-step fields (`drugName`, `dosage`, `frequency`, `startDate`, `endDate`, `rawText`) — same date-parseability rule; otherwise just non-empty strings — no `.min(1)` here, so an empty `drugName`/`dosage`/`frequency` would pass this schema (unlike the manual medication form)

### Rate limits (per-endpoint, in-memory, resets on server restart)
| Endpoint | Limit |
|---|---|
| Patient registration | 5 / min per IP |
| Doctor registration | 5 / min per IP |
| Scanner upload | 10 / min per user |
| Emergency token lookup | 20 / min per IP |
| **Login** | **none** — audit finding sec-1 |

Passwords have no max length in Zod, but bcrypt silently ignores anything past 72 bytes — a real bound to hit with a very long test password, not itself flagged as a bug.

## Manual QA checklist

Doctor verification requires a direct DB flip (no admin UI exists):
```
docker exec medicore-db psql -U postgres -d medicore -c "UPDATE \"Doctor\" SET \"isVerified\" = true WHERE \"userId\" = (SELECT id FROM \"User\" WHERE email = 'doctor@example.com');"
```

### 1. Registration & auth
- [ ] Register a patient account → lands on `/patient` dashboard
- [ ] Register a doctor account → lands on `/doctor`, shows a pending-verification state (unverified)
- [ ] Re-register with the same email → clear "already in use" error, not a crash
- [ ] Log out, log back in as each account → correct dashboard for the role
- [ ] Wrong password → generic invalid-credentials message (not "no such user")

### 2. Doctor verification gate
- [ ] As the unverified doctor, visit `/doctor` and `/doctor/patients` → both show a pending-verification message
- [ ] As the unverified doctor, visit `/scanner` → *(known gap, audit fe-8/coh-4: no pending message shown here — just a silently empty patient list)*
- [ ] After flipping `isVerified`, refresh → pending message gone on `/doctor` and `/doctor/patients`

### 3. Caregiver sharing (patient ↔ doctor link)
- [ ] As patient, `/patient/sharing` → search and add the verified doctor
- [ ] As doctor, `/doctor/patients` → the patient now appears
- [ ] Revoke from the sharing page → doctor drops off the patient's list *(known gap, audit sec-2: emergency QR token not rotated on revoke)*

### 4. Prescribing & editing medications
- [ ] As doctor, open the patient's detail page → "Add Medication" with name/dosage/frequency/start date
- [ ] Try an end date before the start date → *(known gap, audit db-5: generic server-error toast, not a friendly validation message)*
- [ ] As patient, confirm the medication shows on `/patient`
- [ ] As doctor, edit dosage/status on the same medication → change reflects for the patient

### 5. Calendar
- [ ] As patient, `/calendar` → medication appears on its start date; prev/next month navigation works

### 6. Scanner / Medical Vault
- [ ] As doctor, `/scanner` → pick the patient, upload a prescription image *(depends on Google Cloud Vision credentials being configured — if unset, OCR extraction fails; environment gap, not a bug)*
- [ ] Correct the extracted fields in the confirm step, submit
- [ ] Confirm the new prescription + medication show up on both the patient's dashboard and the doctor's patient-detail tabs

### 7. Reports & prescriptions tabs
- [ ] `/patient/[id]/reports` and `/patient/[id]/prescriptions` (from the doctor's patient-detail tabs) render without error

### 8. Emergency access / QR / SOS
- [ ] As patient, open the QR modal → a QR code with a token URL renders
- [ ] Open that URL in an incognito window (logged out) → emergency page shows allergies, conditions, emergency contact, active medications
- [ ] Trigger the SOS modal, hold for 3 seconds → "simulated" alert message with the right profile data
- [ ] *(Optional, confirms audit fe-2)* Tab to the SOS hold button and try Enter/Space — it won't activate; keyboard-only users are blocked today

### 9. Account settings
- [ ] Edit and save profile fields as both roles → persists correctly
- [ ] Notification toggles and "Download my data" show visibly disabled with a "coming soon" tooltip, not fake-functional

### 10. Patient deactivation
No frontend button exists for this (soft-delete is API-only today); skip unless testing directly via `curl -X DELETE` as the assigned doctor.

Anything that doesn't behave as expected and isn't already flagged as a known gap above is worth reporting back — add it to the documented list rather than fixing it.

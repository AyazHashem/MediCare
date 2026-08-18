# MediCore: Backend Remediation + Frontend Build-out

## Context

A prior session review (via ECC's `security-reviewer`, `database-reviewer`, and `code-reviewer` agents) found 21 defects in the MediCare backend (`/home/biloi/Projects/CSE412/MediCare/`) ranging from "the app doesn't compile" to critical authorization bypasses that would let an anonymous internet user reach every patient's medical record. Separately, a frontend prototype exists at `/home/biloi/Projects/CSE412/Prototype/` — a disconnected React/Vite mock built in Figma Make, branded "CareNexus," with no router, no auth, and no backend integration of any kind.

The goal now is to (1) fix every catalogued backend defect and (2) build the real frontend, both **through the ECC pipeline** (`orch-fix-defect` for bugs, `orch-add-feature` for new capability, with `code-reviewer`/`security-reviewer` at every checkpoint, not just once at the end), while explicitly avoiding two failure modes the user flagged: breaking the project's existing (correct, well-documented) structure, and crashing the dev machine, which has 8 CPUs but only ~3GB usable RAM and **zero swap**.

**Decision already made with the user:** the frontend is built *inside* the existing Next.js app (`medicare/app`, `medicare/components`, etc.), filling in its already-scaffolded-but-empty stub files, using MUI. It is **not** a separate app — the Prototype directory is a design/UX reference only and will not be run as its own service going forward.

A Plan agent independently re-verified every claim below against the actual files and surfaced additional real blockers beyond the original review (Prisma 7's driver-adapter requirement, `bcryptjs` missing from `medicare/package.json`, no `node_modules`/Postgres/`.env` provisioned yet, the untouched Tailwind/`create-next-app` scaffold in `app/layout.tsx`/`globals.css`, and a schema-level gap between the prototype's per-dose medication mock data and the real `Medication` model). All of these are folded into the plan below.

---

## Ground rules carried through every phase

- **ECC pipeline, every change:** backend defect fixes go through `orch-fix-defect` (write a failing regression test first, fix to green, `code-reviewer` + `security-reviewer` since these are security/data-integrity defects, gated commit). Frontend slices go through `orch-add-feature` (research/reuse check, plan, TDD, review, gated commit), one vertical slice at a time — a full page wired end-to-end, not "all models then all views."
- **Reviews run repeatedly, at each defect/slice**, per `rules/common/code-review.md`'s mandatory trigger list — not bundled into one pass at the end.
- **Nothing here introduces a second competing system.** Every fix either completes something BACKEND.md already documents (a stub file, a documented-but-missing route) or corrects code to match what BACKEND.md already says — the one exception is a single one-line color correction in BACKEND.md itself (§ Frontend, theme decision). See the "Reuse call-outs" section at the end for the explicit mapping.
- **Device load discipline (binding for every phase below):**
  1. Only **one long-running Node process** at a time — `next dev`, `prisma studio`, a test watcher, and a Playwright browser instance never run concurrently. Check with `ps aux | grep -E 'next|prisma studio'` before starting another.
  2. Test runs are **one-shot** (`--run` / no `--watch`) during TDD loops, with worker count explicitly capped (`--maxWorkers=2` or Vitest's `--pool=forks --poolOptions.forks.maxForks=2`) — never let the runner auto-detect all 8 CPUs.
  3. Playwright E2E runs against `next build && next start`, never `next dev` — no HMR/webpack overhead.
  4. `npm install` runs alone, nothing else concurrent.
  5. Postgres (Docker) is the one exception — lightweight, stays up for the whole session.
  6. Scanner tests mock `extractTextFromImage`, never hit the live billed Google Cloud Vision API in routine runs.
  7. Backend (Phase B/C/D) and frontend (Phase F) work is sequential, not interleaved across subagents — never run `next dev` in one agent's terminal while another runs `prisma migrate dev` in another.

---

## Phase A — Environment bring-up (prerequisite, not a review item)

1. `docker run -d --name medicore-db -e POSTGRES_PASSWORD=devpass -e POSTGRES_DB=medicore -p 5432:5432 postgres:16` — leave running for the whole project.
2. Create `medicare/.env.local` (gitignored): `DATABASE_URL`, `NEXTAUTH_SECRET` (`openssl rand -base64 32`), `NEXTAUTH_URL=http://localhost:3000`, `NEXT_PUBLIC_APP_URL=http://localhost:3000`; GCV vars can stay dummy until Phase F4.
3. Do not `npm install` yet — wait for Phase B1's dependency consolidation so it's one install, not several.

## Phase B — Won't-build blockers (nothing runs until these land)

1. **Consolidate Prisma into `medicare/`.** Move `prisma/schema.prisma`, `prisma/migrations/**`, `prisma.config.ts` from repo root into `medicare/`. Delete the root `package.json`, `package-lock.json`, `prisma.config.ts`, `prisma/` — pure leftover from before the submodule was flattened (`git log`: `ba08e32 fix: removed submodule, added medicare as a regular folder`), and this restores BACKEND.md's own documented structure rather than deviating from it. In `medicare/package.json` add deps `pg`, `@prisma/adapter-pg`, `bcryptjs` (currently missing entirely — registration is unbuildable without it); devDeps `prisma@^7.9.1`, `dotenv`, `@types/bcryptjs`, `@types/pg`; add `"postinstall": "prisma generate"`. Then run `npm install` once in `medicare/`.
2. **`medicare/lib/prisma.ts`** — adapter-based singleton (Prisma 7 requires a driver adapter for all SQL providers, confirmed via the `prisma-upgrade-v7` skill's `driver-adapters.md`):
   ```ts
   import { PrismaClient } from "@prisma/client"
   import { PrismaPg } from "@prisma/adapter-pg"
   const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }
   const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
   export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })
   if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma
   ```
   (Schema stays on the legacy `prisma-client-js` generator with no `output` override, so the import path stays `"@prisma/client"`, not a `generated/` path.)
3. **`medicare/lib/utils.ts`** — `getErrorMessage(error: unknown)` narrower (per the TS coding-style rule) plus any date-parsing helper needed by Phase E1.
4. **`medicare/lib/logger.ts`** — minimal `logger.error(context, error, meta?)` wrapping `console.error`, explicitly documented as class-project-scoped. Used to fix all 23 silently-swallowed catch blocks — fixed **in the same commit as each route's other changes** in Phase C/D, not as a separate sweep.
5. **`medicare/lib/authz.ts`** — the shared ownership/assignment module nearly every Phase C/D/F3.5 fix depends on: `getDoctorRecord(userId)` / `getPatientRecord(userId)` (resolve `User.id` → `Doctor`/`Patient`, fixing the ID-confusion bug at its root instead of patching one comparison), `requireSession()`, `requirePatientSelfOrAssignedDoctor(session, patientId)`, `requireDoctorAssignment(session, patientId)`. Pattern lifted from the one route that already gets this right: `medicare/app/api/calendar/route.ts:30-33`.
6. **`medicare/lib/rxParser.ts`** — regex parser producing the `ParsedPrescription` shape BACKEND.md documents, consumed by `scanner/route.ts` (already correctly wired to import it).
7. **`medicare/types/*.ts`** — fill `index.ts`, `patient.ts`, `doctor.ts`, `medication.ts`, `scanner.ts`, `next-auth.d.ts` (session augmentation for `{id, email, role}`). `types/emergency.ts` is already correct — reuse as-is.
8. **`medicare/lib/theme.ts`** — new MUI theme file (see Phase F theme decision below).
9. **`medicare/lib/auth.ts`** — NextAuth v5 config: `CredentialsProvider` (bcrypt.compare against `User`), `PrismaAdapter(prisma)`, `session.strategy = "jwt"`, `callbacks.jwt`/`callbacks.session` shaping `session.user = {id, email, role}`.
10. **`medicare/app/api/auth/[...nextauth]/route.ts`** — `export const { GET, POST } = handlers` from B9.
11. **`medicare/app/api/doctors/[id]/route.ts`** — implement GET (any authenticated, per BACKEND.md), PATCH/DELETE (DOCTOR, self-only via `authz.ts`, not the old ID-confusion pattern). DELETE catches Prisma's `P2003` FK-violation code and returns `409` instead of crashing (see Phase D4).
12. **Replace `medicare/app/api/medications/route.ts`.** Today it's a byte-for-byte copy of `patients/[id]/medications/route.ts` with no `[id]` segment in its actual path. Replace with GET (role-filtered list, mirroring `calendar/route.ts`'s scoping) and POST (DOCTOR-only, `doctorId` derived from session via `authz.ts`, requires `DoctorPatient` to exist, Zod-validated).
13. **Move `medicare/app/api/patients/medical-profile/route.ts` → `medicare/app/api/patients/[id]/medical-profile/route.ts`** (git mv, same bug pattern as B12). Add the ownership check it currently lacks entirely via `authz.ts`.

*Gate: nothing below executes end-to-end until B1–B13 land.*

## Phase C — Critical authorization / data-integrity fixes

Each item: `orch-fix-defect`, red test first, `code-reviewer` + `security-reviewer`, gated commit.

1. **DoctorPatient enforcement** on `patients/[id]/route.ts` (GET/PATCH/DELETE), `medications/[id]/route.ts` (PATCH/DELETE), `patients/[id]/prescriptions/route.ts` (POST), `patients/[id]/reports/route.ts` (POST) — swap role-only checks for `authz.ts`'s helpers. Regression test: a doctor with no `DoctorPatient` row for the target patient gets 403 on all five verbs.
2. **Sub-resource GET ownership** — currently zero checks — on `.../medications`, `.../reports`, `.../prescriptions`, `.../qr`, and the relocated `.../medical-profile`. Regression test: patient A's session cannot GET patient B's data (use 404, not 403, so the response doesn't confirm the ID exists — consistent with not wanting IDs to become a useful oracle).
3. **Doctor credential verification (minimal, class-project scope).** Migration: `Doctor.isVerified Boolean @default(false)`. `POST /api/doctors` always creates unverified. New `PATCH /api/doctors/[id]/verify`, ADMIN-only (the `Role` enum already has `ADMIN`, currently unused). No admin UI in scope — seed one ADMIN user manually via Prisma Studio for grading/demo. Gate `GET /api/patients` and medication/prescription creation on `isVerified === true`; add `isVerified` to the JWT/session shape (B9) to avoid an extra DB round-trip per check.
4. **Client-supplied identity → session-derived identity.** `scanner/route.ts` PUT and `patients/[id]/prescriptions/route.ts` POST: drop `doctorId` from the request body/Zod schema entirely, derive via `authz.ts`. Regression test: a forged `doctorId` in the body never ends up on the created record; the record always matches the caller's own `Doctor.id`.
5. **Patient.id vs User.id confusion** — subsumed by C1/B5 (`requirePatientSelfOrAssignedDoctor` compares against `patient.userId` fetched from the DB, not the raw session/route-param mismatch). Add an explicit "happy path" regression test — a patient can GET/PATCH their *own* record — since this bug currently breaks the feature for everyone, not just attackers.
6. **Emergency-token redesign.** Migration: `Patient.emergencyToken String? @unique` (nullable, no rows exist yet so no backfill needed, but written nullable-first for migration safety). `GET /api/patients/[id]/qr` (post-C2 fix) lazily generates via `crypto.randomUUID()` on first call, persists it, encodes `${NEXT_PUBLIC_APP_URL}/emergency/${emergencyToken}`. New `POST /api/patients/[id]/qr/rotate` (self-or-assigned-doctor) regenerates, invalidating the old link. Rename `emergency/[id]/route.ts` → `emergency/[token]/route.ts`, looking up by `emergencyToken`. Add rate limiting here (Phase D5) since it's the one route that can't be protected by auth by design.
7. **`DELETE /api/patients/[id]` hard-delete → soft delete.** Migration: `Patient.deactivatedAt DateTime?`. DELETE sets the timestamp instead of `prisma.patient.delete()`, preserving every cascade-linked `Medication`/`Prescription`/`MedicalReport`/`MedicalProfile` row — this is what actually satisfies BACKEND.md's "medications are never hard-deleted" principle for patient deletion, not just single-medication cancellation. `GET /api/patients` and other listing queries filter `deactivatedAt: null` by default. Also swap this route's doctor-only check to `requireDoctorAssignment` (today any doctor can deactivate any patient).

## Phase D — High findings

1. **`middleware.ts`** — add `/emergency` to the public-path exclusion (rename the concept from `isAuthPage` to `isPublicPage`, covering `/login`, `/register`, `/emergency`). Must land before Phase F8 is testable.
2. **FK indexes** — one migration: `@@index([patientId])`/`@@index([doctorId])` on `Medication` and `Prescription`, `@@index([patientId])` on `MedicalReport` and `DoctorPatient` (its composite `@@id([doctorId, patientId])` doesn't serve `WHERE patientId = ?`), `@@index([userId])` on `Account` and `Session`.
3. **Logging sweep** — final `grep -rn "catch (error)" medicare/app/api` check that every hit is followed by a `logger.error(...)` call (should already be true if B4/Phase C/D routes were fixed in-place per the rule above).
4. **Doctor-delete FK handling** — keep `Medication.doctor`/`Prescription.doctor` on `onDelete: Restrict` (switching to `Cascade` would silently destroy prescribing history, the same class of bug as C7). Catch Prisma's `P2003` in `DELETE /api/doctors/[id]` (B11), return `409` with a clear message instead of an unhandled 500.
5. **Rate limiting** — `medicare/lib/rateLimit.ts`, simple in-memory token bucket keyed by IP, documented as single-instance-only. Apply to `POST /api/doctors`, `POST /api/patients`, `GET /api/emergency/[token]`, `POST /api/scanner`.
6. **Unscoped listings** — `GET /api/patients`: DOCTOR role defaults to `DoctorPatient`-scoped results only. `GET /api/doctors`: stays broad (patient-facing "find a doctor" directory needed by Phase F6) but adds pagination and excludes `isVerified: false` doctors.

## Phase E — Medium/Low findings (bundled into whichever route Phase C/D already touches, not separate passes)

1. Zod date fields (`dateOfBirth`, `issuedAt`, `reportedAt`, `endDate`, scanner dates) → `.refine()`/`z.coerce.date()`.
2. `MedicalProfile.bloodGroup` → `z.enum([...])` at the API boundary (DB stays `String?`, an enum migration is unnecessary churn for an 8-value set).
3. DB `CHECK` constraints on medication date ordering / non-empty dosage-frequency — raw-SQL migration, last, once schema is otherwise stable.
4. Light `.regex()` additions on phone/dosage/frequency fields, bundled into whichever schema is already open.
5. Minimal `.github/workflows/ci.yml` (`npm run lint && npm test`) — added last, once Phase C/D's TDD work has actually produced tests to run in it.

## Phase F — Frontend vertical slices (`orch-add-feature`, one slice at a time)

**Theme decision:** standardize `medicare/lib/theme.ts` on the Prototype's full, deliberately-designed palette — primary `#0E7C6B`, secondary/attention `#E1A32E`, error/emergency-only `#C62B2B`, background `#F4F7F5`, text `#0F2E27`/`#4E6C61` — rather than BACKEND.md's single unelaborated line (`#1a6b5a`, no accompanying palette). The prototype is the user-designated UX reference and has a complete system (typography included: Bricolage Grotesque for display, Instrument Sans for body, Spline Sans Mono for data/timestamps, loaded via `next/font/google`). The only doc change anywhere in this plan: correct BACKEND.md's one-line color note to match.

**Explicit scope decisions carried into the slices below** (state these to the user again before the relevant slice, since they're visible product differences from the prototype, not styling choices):
- No per-dose medication tracking. The prototype's interactive "Health Pulse" timeline needs a per-dose log the real `Medication` model doesn't have (only course-level `status: ACTIVE|COMPLETED|CANCELLED`). Replace with an honest "active medications today" list + an adherence ring driven by `activeCount / totalPrescribed`, not fabricated per-dose data. A real per-dose log is a distinct future `MedicationDoseLog` model, out of scope here.
- SOS is a UI-only simulation (hold-to-activate interaction ported as-is, no backend call — no emergency-dispatch integration partner exists), but its info panel shows real medical-profile data fetched for the QR widget rather than the prototype's hardcoded values.
- Account Settings' notification toggles and "Download my data" have no backend equivalent — ship as visibly disabled/"coming soon," not fake-persisted.

Order:

0. **App shell/providers.** Rewrite `app/layout.tsx` (currently the untouched `create-next-app` scaffold, confirmed) and `app/globals.css` (currently `@import "tailwindcss"` + Geist fonts, confirmed) — remove Tailwind (`postcss.config.mjs`, `tailwindcss`/`@tailwindcss/postcss` deps) since MUI's `CssBaseline` + theme tokens replace its role and the two systems must not coexist. Add `SessionProvider`, `AppRouterCacheProvider`, `ThemeProvider`, `CssBaseline`, a new `app/providers.tsx` wrapping `QueryClientProvider` — exactly BACKEND.md's documented stack. Rewrite `app/page.tsx` to redirect to `/login`. Build `app/(dashboard)/layout.tsx` porting `Prototype/src/App.tsx`'s sidebar/drawer/bottom-tab-bar structure, replacing its `activeView` string-switch with Next's own `usePathname()` routing and MUI `Drawer`/`AppBar`/`BottomNavigation`. New `medicare/components/layout/` (Sidebar, Header, BottomTabBar) and `medicare/components/shared/` (QRModal, SOSModal) — the least-surprising extension of the existing `components/{role}/` convention, not a parallel structure. Rebrand "CareNexus" → "MediCore" throughout.
1. **Auth** (`/login`, `/register`) — MUI forms, `signIn("credentials", ...)`, tabbed doctor/patient registration posting to the already-implemented `POST /api/patients`/`POST /api/doctors`. No prototype equivalent (it has no auth) — new UI, first slice since everything else needs a real session to test against.

   **Status: built and committed (`108d811`), functional but intentionally plain** — the user reviewed it live and chose to move on rather than polish now. **REVISIT AFTER SLICE 9**: once the whole frontend exists and the full visual language is established across all pages, come back and give `/login` and `/register` a real design pass (currently a bare centered MUI card, no illustration/branding treatment, no confirm-password field, minimal micro-interactions) so the auth pages match the finished app rather than being the first, roughest thing built. Do not forget this — surface it explicitly once slice 9 is done, don't wait to be asked.
2. **Patient self-dashboard** (`/patient`) — fill `hooks/usePatient.ts`, `hooks/useMedications.ts`, `components/patient/{MedicationCard,MedicationList}.tsx`. Needs Phase C fully merged (first slice touching protected patient data for real).
3. **Doctor dashboard** (`/doctor`, `/doctor/patients`) — fill `components/doctor/{PatientCard,PatientList,MedicationForm}.tsx`. Needs D6's scoped `GET /api/patients`.
   **3.5. New backend addition, run with Phase-C-style rigor (regression test first, security-sensitive):** `POST /api/patients/[id]/doctors` (patient adds a doctor by license/email, verifies `isVerified`, creates `DoctorPatient`) and `DELETE /api/patients/[id]/doctors/[doctorId]` (revoke). Needed by slice 6.
4. **Medical Vault** (`/scanner`, `/patient/[id]/reports`) — fill `hooks/useScanner.ts`, `components/scanner/*.tsx`, porting the prototype's three-state upload flow but calling the real `POST`/`PUT /api/scanner` instead of its `mockExtract()`. `components/patient/ReportViewer.tsx` remaps the prototype's `Document` shape to the real `MedicalReport` (`category` → `type` enum; drop `physician`, the schema has no such field). Needs B6, C4, D5.
5. **Medication Reminders** (`/calendar`, `/patient/[id]/medications`) — fill `hooks/useCalendar.ts`, `components/calendar/MedicationCalendar.tsx` against the already-correct `GET /api/calendar`. Needs D2.
6. **Caregiver Sharing** (new `/patient/sharing` — a genuine gap not in BACKEND.md's table, filled here) — ports the prototype's table/card layout, drops the mock `expiresAt` countdown (no real expiry concept) in favor of `DoctorPatient.assignedAt`, wires "Revoke" to slice 3.5's DELETE endpoint.
7. **Account Settings** (new `/account`) — branches on role, `PATCH /api/patients/[id]` or `PATCH /api/doctors/[id]`.
8. **Emergency public page** (`app/emergency/[token]/page.tsx`, new directory — doesn't exist at all today) — no layout chrome, print-friendly, no auth. Needs C6 and D1 both merged.
9. **Doctor's patient-detail view** (`/patient/[id]` under doctor context) — reuses slices 2/4/5's components in a doctor-facing wrapper, gated by `requireDoctorAssignment` server-side; the slice that most directly exercises the C1 fix from the UI side.

---

## Critical files

- `medicare/lib/authz.ts` (new) — shared ownership/assignment guard, the deduplication that *is* the fix for most of Phase C.
- `medicare/lib/prisma.ts` — Prisma 7 adapter-based singleton, blocks every route.
- `medicare/lib/auth.ts` — NextAuth v5 config, blocks every protected route and the entire frontend session.
- `prisma/schema.prisma` (moves to `medicare/prisma/schema.prisma`) — carries `isVerified`, `emergencyToken`, `deactivatedAt`, and the index migrations.
- `medicare/package.json` — dependency consolidation (`pg`, `@prisma/adapter-pg`, `bcryptjs`, `prisma`, `dotenv` all currently missing).
- `medicare/lib/theme.ts` (new) — the single MUI theme file both workstreams depend on.
- `BACKEND.md` — source of truth throughout; touched only for the one-line theme-color correction.

## Reuse call-outs (nothing here forks the structure)

Prisma client: one singleton (`lib/prisma.ts`), imported via the `@/lib/prisma` alias every route already uses. Auth: one `lib/auth.ts` + one route re-export, matching BACKEND.md's documented `auth()`/`useSession()` pattern exactly. Ownership logic: one `lib/authz.ts`, replacing the current copy-pasted, inconsistently-buggy per-route checks — Phase C's fix *is* this deduplication. Route structure: `app/api/**` keeps BACKEND.md's documented table; the two misplaced files (B12, B13) are corrected to match it, not left as a parallel scheme. Component/hook/type folders: existing stubs filled in place; the only new folders (`components/layout/`, `components/shared/`) extend the existing `components/{category}/` convention. Design system: the prototype's CSS-variable palette is ported *into* MUI's theme tokens, not run alongside MUI as a second styling system — this is also how the `#1a6b5a`/`#0E7C6B` tension gets resolved, by making one file the single source of truth.

## Verification

- **Phase B done:** `cd medicare && npm run build` succeeds; `npx prisma migrate dev` applies cleanly against the Phase A Postgres container; `npm run dev` serves `/login` without a 500.
- **Each Phase C/D item:** its regression test fails before the fix (red), passes after (green); `code-reviewer` + `security-reviewer` findings addressed before the commit gate.
- **Each Phase F slice:** manually exercised in a browser against the running dev server (start it per the device-load rule — nothing else running concurrently) for its golden path and at least one edge case; `orch-add-feature`'s review gate passed before commit.
- **End-to-end, after Phase F9:** a fresh `docker` Postgres + `npm install` + `npx prisma migrate deploy` + `npm run build && npm run start` boots cleanly; a doctor and patient account can be registered, a doctor manually verified via Prisma Studio, a `DoctorPatient` link created through the UI, a medication prescribed and viewed on both dashboards, a report uploaded through the scanner flow, and the emergency page loaded unauthenticated via its token URL — the full documented feature set, exercised once, end to end.

---

## Phase G — Deployment readiness (Vercel + Neon + Google Cloud Vision, free tier)

### Context

A five-lane audit (documented separately as the "MediCore Diagnostic" artifact, 71 findings, intentionally left unfixed per the explicit "course project, not production" call) was followed by a deployment-specific recheck: what happens when this working, fully-tested local app actually gets deployed to free hosting. That recheck surfaced 9 findings — 4 that break the app immediately on deploy, 4 that degrade under real (even light) concurrent traffic because the code implicitly assumed a single long-running local process, and 1 standing functional gap that becomes more visible with real use.

The user explicitly scoped this phase to **deployment-readiness only**: fix what's needed to deploy correctly and not silently break in production, and nothing beyond that. The 71-finding audit backlog stays documented-and-skipped. The login/register visual polish (tracked since Phase F1) stays deferred. No new features — in particular, the fact that uploaded scan images are never stored anywhere (finding 9 of the recheck) is *not* being built out with cloud file storage; it stays a known, accepted limitation in production, the same way the audit's Medium/Low findings do.

Target stack, chosen for being genuinely free at this project's scale: **Vercel** (app hosting — native Next.js support, serverless functions cover `app/api/**` with no separate backend to run) + **Neon** (serverless Postgres, free tier, what Vercel's own Postgres offering is built on) + the already-integrated **Google Cloud Vision** free monthly quota for the scanner's OCR.

### Code changes — required to actually deploy successfully on Vercel + Neon

Reevaluated against the strict "deployment-ready only" bar: each item below is something that will *actually* break or definitely misbehave on this specific target stack, not general hardening. Two items originally in this list (`trustHost`, the middleware→proxy rename) were cut after reevaluation — see the "Deferred, not required" section below for why.

1. **`medicare/.gitignore`** — add `!.env.example` right after the existing `.env*` line. Confirmed via `git check-ignore -v` that the current bare `.env*` pattern would silently swallow the new `.env.example` below without this negation.

2. **`medicare/.env.example`** (new file) — document every env var the app actually needs, derived from a full `process.env.` grep across `app/`, `lib/`, `auth.config.ts`, `middleware.ts`, `prisma.config.ts`: `DATABASE_URL`, optional `DIRECT_URL` (see item 4's note), `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `GOOGLE_CLOUD_KEYFILE_PATH` (local-dev fallback), `GOOGLE_CLOUD_CREDENTIALS_JSON` (production), `NEXT_PUBLIC_APP_URL`. One-line comment per var explaining local-vs-production value and why it's needed. `NODE_ENV` deliberately omitted — set automatically by the platform. This exists specifically because the manual runbook below has no other authoritative reference for what to type into Vercel's env var UI.

3. **`medicare/lib/gcv.ts`** — the scanner's OCR client currently only supports `keyFilename` (a local file path), which doesn't exist on Vercel's serverless filesystem. This is a hard failure, not a degradation — the scanner feature cannot work at all on Vercel without this change. Change to prefer a `GOOGLE_CLOUD_CREDENTIALS_JSON` env var (parsed via `JSON.parse` into the `credentials` option `@google-cloud/vision`'s `ImageAnnotatorClient` already accepts), falling back to the existing `keyFilename` path when that var is absent — so local dev keeps working unchanged via `.env.local`, and production supplies the same service-account JSON as a Vercel env var instead. `extractTextFromImage` itself is unchanged.

4. **`medicare/package.json`** — change `"build": "next build"` to `"build": "prisma migrate deploy && next build"`. Confirmed `.github/workflows/ci.yml` only runs `lint`/`test`, never `build`, so this cannot affect CI. This is the single biggest deploy blocker: without it, nothing ever applies the schema to the production database, and every DB-touching route 500s from the first visit. A failed migration blocking the deploy is the correct failure mode here (better than shipping app code against a mismatched schema) — this is a single small project, not a zero-downtime multi-instance service where that tradeoff would need more care. Side effect: local `npm run build` now also needs a locally reachable Postgres running, same one the existing `docker exec medicore-db ...` setup in `TESTING.md` already targets.

   *Coupling to be aware of, not a required upfront change:* `prisma migrate deploy` runs DDL and takes advisory locks, which can be unreliable over a pooled (PgBouncer-style) connection — exactly why Neon hands out both a pooled and a direct connection string. Default plan: just try the pooled `DATABASE_URL` first during the runbook's first deploy (step 5 below). If the migration step fails with a lock/timeout-shaped error (not a SQL error), fall back to using Neon's direct connection string for that deploy — no code change needed to do this, just a temporarily different env var value.

5. **`medicare/lib/prisma.ts`** — add `max: 5` to the existing `new PrismaPg({ connectionString: ... })` call (confirmed valid: `PrismaPg`'s constructor accepts `pg.PoolConfig`, which includes `max`). Do **not** touch the `NODE_ENV`-gated `globalForPrisma` caching — confirmed via Prisma's own bundled Next.js singleton reference that this is the correct, current, official pattern, not a bug. Keeping this in the required list (rather than deferring like the two items below) because it's a single-line, zero-risk change that directly reduces the odds of exhausting Neon's free-tier connection limit under nothing more than the app's own existing pattern of firing several concurrent requests per page load — cheap enough that there's no real reason to defer it. Pair with using Neon's *pooled* connection string for `DATABASE_URL` in production (see runbook step 4).

### Deferred — not required for this deployment, revisit later

These were in the original draft but don't survive the "will this actually break Vercel + Neon specifically" test — cut to keep this phase honestly scoped to deployment-readiness, not general hardening:

- **`trustHost` in `auth.config.ts`.** NextAuth v5 auto-detects Vercel's environment and sets this correctly on its own; it only becomes necessary if this app is ever deployed somewhere other than Vercel. No action now — if sign-in ever fails after deploy with an "untrusted host"-shaped error, that's the one-line fix to reach for.
- **The `middleware.ts` → `proxy.ts` codemod.** Today this is only a build warning, not a failure — `middleware.ts` still works correctly on the installed Next.js version. Renaming it now adds a (small but real) behavior change — Next 16's `proxy.js` convention defaults to the Node.js runtime instead of middleware's old Edge default — for zero deployment benefit today. Worth doing before the next Next.js major version bump, not as part of getting this deploy live.

### Manual deployment runbook (accounts and dashboards — not code)

These steps need the user's own accounts/credentials and can't be executed from this session:

1. **Neon** — create a free-tier project; copy both the pooled (`-pooler` in hostname) and direct connection strings.
2. **Google Cloud Vision** — generate a fresh service-account JSON key (don't reuse one that's ever touched a committed file); copy its full raw contents.
3. **Vercel** — import the GitHub repo; set **Root Directory to `medicare`** in Settings → General (required — there's no `package.json` at the git repo root by design, so Vercel's auto-detection needs to be told explicitly).
4. **Vercel env vars** (Production, and Preview if desired): `DATABASE_URL` = Neon pooled string; `NEXTAUTH_SECRET` = a fresh `openssl rand -base64 32` value (not the local dev one); `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` = the real deployed URL, both set **before** the first deploy since `NEXT_PUBLIC_` vars are inlined at build time; `GOOGLE_CLOUD_CREDENTIALS_JSON` = the full JSON from step 2. Leave `GOOGLE_CLOUD_KEYFILE_PATH` unset in Vercel — it's the local-dev-only fallback.
5. **First deploy** — trigger it, watch the build log for the `prisma migrate deploy` step specifically, confirm all 4 existing migrations apply cleanly (see code-change item 4's coupling note if it fails on a lock/timeout).
6. **Verify against the live URL using the existing `TESTING.md` checklist** rather than inventing a new one — section 1 exercises auth end-to-end, section 6 (scanner) is the only way to confirm `GOOGLE_CLOUD_CREDENTIALS_JSON` actually works in production (nothing in the automated suite can, since CI has no GCV credential), section 8 confirms the QR/emergency link embeds the real domain instead of `localhost`. If the rate limiter, the never-populated `fileUrl`, or an "untrusted host" sign-in error (see the deferred `trustHost` note above) come up during this pass, they're expected/known — not regressions to chase, though the `trustHost` one has a documented one-line fix if it actually happens.

### Verification (code changes, before touching any dashboard)

Run locally, one process at a time per this project's established device-load discipline (`vitest.config.ts` already caps `maxForks: 2`, tests run one-shot):

- After each of the 5 required code changes (gitignore, .env.example, gcv.ts, package.json, prisma.ts): `npx tsc --noEmit && npm run lint && npm test`.
- After the `package.json` build-script change specifically: ensure local Postgres is up first (this now runs `prisma migrate deploy` as part of the build), then `npm run build` — confirm it exits 0 and the migration step reports success/"already applied".
- Final pass once everything is in place: `npx tsc --noEmit && npm run lint && npm test && npm run build` chained together, confirming the full 66/66 suite and a clean build still hold with all 5 changes combined.

### Critical files
- `medicare/package.json`
- `medicare/lib/gcv.ts`
- `medicare/lib/prisma.ts`
- `medicare/.gitignore`
- `medicare/.env.example` (new)

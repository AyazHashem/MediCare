# MediCore — Deployment Notes

Post-fix breakpoints check and credentials checklist, taken after Phase G (deployment readiness) was implemented and committed (`c19f8a8`..`2135daf` on `main`/`onik`). See `plan-accordingly-to-mitigate-twinkling-rainbow.md` in this directory for the full implementation plan those commits came from, and `TESTING.md` for the manual QA checklist to run once deployed.

## Breakpoints check

**Right now, locally: nothing broken.** `tsc`, `eslint`, the full 66/66 test suite, and a clean `npm run build` (including the `prisma migrate deploy` step added in Phase G) all pass as of commit `2135daf`.

**After deployment, ranked by how likely they are to actually bite:**

| Likely to happen | Item | What it looks like | Status |
|---|---|---|---|
| Medium | No `engines` field in `package.json` | Vercel picks its own default Node.js version instead of matching the dev machine's (v26.7.0). Usually fine, but a version-specific behavior difference is possible. | Not fixed — optional |
| Medium | `NEXTAUTH_URL`/`NEXT_PUBLIC_APP_URL` chicken-and-egg | The real Vercel URL isn't known until after the *first* deploy, and `NEXT_PUBLIC_` vars are baked in at build time — the first deploy will have wrong QR/emergency links until the URL is set correctly and a **second deploy** is triggered. | Operational step, not a bug |
| Medium | Neon connection string needs `?sslmode=require` | Neon enforces SSL; the string copied from their dashboard already includes this, but a hand-typed string (e.g. for `DIRECT_URL`) needs the suffix or the connection fails outright. | Reminder, not a code issue |
| Low | `trustHost` not set in `auth.config.ts` | Deferred deliberately — NextAuth v5 auto-detects Vercel correctly in the overwhelming majority of cases. Only matters if deployed somewhere other than Vercel. | Deferred by design |
| Low | `middleware.ts` deprecation warning | Shows at every build (`The "middleware" file convention is deprecated`). Cosmetic today — still works correctly. Revisit before the next Next.js major version. | Deferred by design |
| Known, accepted | Rate limiter is even less effective on serverless | In-memory, resets per cold start — registration/scanner/emergency-lookup throttling won't reliably hold under real concurrent traffic. Out of scope per the "deployment-ready only" call. | Documented, not fixed |
| Known, accepted | Uploaded scan photos are never stored | OCR'd and discarded, no cloud storage integration. Would be a feature addition, not a deployment fix. | Documented, not fixed |

Nothing here is a hard blocker the way the 4 fixed items were — everything left is a low-probability edge case, a one-time operational gotcha, or a deliberate scope call already made.

## Credentials checklist

| # | Credential | Where to get it | Notes |
|---|---|---|---|
| 1 | **Neon Postgres connection strings** | Sign up free at neon.tech, create a project, open the dashboard's **Connection Details** widget. Toggle "Pooled connection" for `DATABASE_URL`; the direct (non-pooled) string is `DIRECT_URL`, only needed as a fallback. | Both come from the same screen — copy exactly as shown, SSL is already included. |
| 2 | **`NEXTAUTH_SECRET`** | No account needed — a random value, e.g. via `openssl rand -base64 32`. | Use a fresh one for production — don't reuse whatever's in local `.env.local`. |
| 3 | **Google Cloud Vision service-account JSON** | console.cloud.google.com → select/create a project → enable the **Cloud Vision API** → **IAM & Admin → Service Accounts → Create Service Account** → grant a minimal role like *Cloud Vision AI Service Agent* → **Keys → Add Key → Create new key → JSON**. | Paste the entire file contents as `GOOGLE_CLOUD_CREDENTIALS_JSON` in Vercel. Generate a fresh key rather than reusing the one referenced by local `GOOGLE_CLOUD_KEYFILE_PATH`. |
| 4 | **Vercel account + GitHub repo access** | Sign up free at vercel.com (GitHub OAuth is easiest) → **Add New Project** → import the `MediCare` repo (or a fork, depending on GitHub permissions on `AyazHashem/MediCare`) → set the branch to `onik` and **Root Directory to `medicare`**. | Needs at least read access to the GitHub repo for Vercel to import it. |
| 5 | **`NEXTAUTH_URL` / `NEXT_PUBLIC_APP_URL`** | Not a credential — Vercel assigns this automatically (`your-project.vercel.app`) after the first deploy. | Set both to that value in Vercel's env vars, then trigger a second deploy so the `NEXT_PUBLIC_` build-time value takes effect (see the chicken-and-egg note above). |

Everything else the app needs (`prisma migrate deploy`, the build itself) runs automatically once these five are in place.

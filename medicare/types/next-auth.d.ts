import type { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      role: string
      // The caller's own Doctor.id or Patient.id (whichever matches role).
      // Unlike isVerified, this never changes once set — safe to cache in
      // the session instead of re-querying on every page.
      profileId: string | null
    } & DefaultSession["user"]
  }

  interface User {
    role: string
    profileId: string | null
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: string
    profileId: string | null
  }
}

import type { NextAuthConfig } from "next-auth"

// Edge-safe NextAuth config: no PrismaAdapter, no bcryptjs, no providers.
// Next.js middleware runs on the Edge runtime by default, which can't load
// Node-only modules — importing the full lib/auth.ts (Prisma + bcryptjs)
// from middleware.ts crashes at runtime ("Failed to load external module
// node:util/types") even though it typechecks and builds fine, since that
// failure only shows up when the Edge bundle actually executes. Middleware
// only needs to verify an existing JWT, which these callbacks alone can do;
// the Credentials provider and PrismaAdapter are added on top of this
// config in lib/auth.ts, which only ever runs in the Node.js runtime (API
// routes, server components).
export const authConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string
        token.role = (user as { role: string }).role
        token.profileId = (user as { profileId: string | null }).profileId
      }
      return token
    },
    async session({ session, token }) {
      session.user.id = token.id as string
      session.user.role = token.role as string
      session.user.profileId = token.profileId as string | null
      return session
    },
  },
} satisfies NextAuthConfig

import type { NextAuthConfig } from "next-auth"

export const authConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string
        token.role = user.role as "ADMIN" | "DOCTOR" | "PATIENT"
        token.doctorId = (user as { doctorId?: string | null }).doctorId ?? null
        token.patientId = (user as { patientId?: string | null }).patientId ?? null
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as "ADMIN" | "DOCTOR" | "PATIENT"
        session.user.doctorId = (token.doctorId as string | null) ?? null
        session.user.patientId = (token.patientId as string | null) ?? null
      }
      return session
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const isAuthPage =
        nextUrl.pathname.startsWith("/login") ||
        nextUrl.pathname.startsWith("/register")
      const isPublicPage =
        isAuthPage ||
        nextUrl.pathname === "/" ||
        nextUrl.pathname.startsWith("/emergency")

      if (!isLoggedIn && !isPublicPage) {
        return false
      }

      if (isLoggedIn && isAuthPage) {
        const defaultDashboard =
          auth?.user?.role === "DOCTOR" ? "/doctor" : "/patient"
        return Response.redirect(new URL(defaultDashboard, nextUrl))
      }

      return true
    },
  },
  providers: [],
} satisfies NextAuthConfig

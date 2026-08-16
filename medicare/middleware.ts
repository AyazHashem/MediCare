import NextAuth from "next-auth"
import { NextResponse } from "next/server"
import { authConfig } from "@/auth.config"

// Uses the Edge-safe authConfig directly (not lib/auth.ts) — see
// auth.config.ts for why. This instance only verifies the existing JWT,
// it never authenticates a new login, so it needs no adapter/providers.
const { auth } = NextAuth(authConfig)

export default auth((req) => {
  const { nextUrl, auth: session } = req
  const isLoggedIn = !!session?.user

  const isAuthPage =
    nextUrl.pathname.startsWith("/login") || nextUrl.pathname.startsWith("/register")
  const isPublicPage = isAuthPage || nextUrl.pathname.startsWith("/emergency")

  // Redirect unauthenticated users to login (except public pages, which
  // includes /emergency — no-login access there is intentional, per
  // BACKEND.md: emergency responders shouldn't need an account)
  if (!isLoggedIn && !isPublicPage) {
    return NextResponse.redirect(new URL("/login", nextUrl))
  }

  // Redirect logged in users away from the auth pages specifically —
  // /emergency stays reachable for a logged-in user too
  if (isLoggedIn && isAuthPage) {
    return NextResponse.redirect(new URL("/patient", nextUrl))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}

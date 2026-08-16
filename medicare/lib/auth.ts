import { PrismaAdapter } from "@auth/prisma-adapter"
import { compare } from "bcryptjs"
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { prisma } from "@/lib/prisma"

// Constant-time-ish decoy hash so "no such user" and "wrong password" take
// the same code path (a real bcrypt compare either way) instead of the
// unknown-email case short-circuiting before ever calling compare() — that
// timing gap is a login-latency oracle for email enumeration.
const DUMMY_HASH = "$2a$12$CwTycUXWue0Thq9StjUM0uJ8xLXQY.Vsjxxxxxxxxxxxxxxxxxxxx"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email
        const password = credentials?.password
        if (typeof email !== "string" || typeof password !== "string") {
          return null
        }

        const user = await prisma.user.findUnique({ where: { email } })
        const isValid = await compare(password, user?.password ?? DUMMY_HASH)
        if (!user || !isValid) return null

        return { id: user.id, email: user.email, role: user.role }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string
        token.role = (user as { role: string }).role
      }
      return token
    },
    async session({ session, token }) {
      session.user.id = token.id as string
      session.user.role = token.role as string
      return session
    },
  },
})

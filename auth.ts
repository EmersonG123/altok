import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";

/**
 * Dominio permitido para iniciar sesión. La app original solo aceptaba @unsch.edu.pe.
 * ALLOWED_EMAIL_DOMAIN="*" permite cualquier cuenta de Google (útil para pruebas).
 */
const allowedDomain = (process.env.ALLOWED_EMAIL_DOMAIN ?? "unsch.edu.pe").trim().toLowerCase();

export function isAllowedEmail(email?: string | null) {
  if (!email) return false;
  if (allowedDomain === "*" || allowedDomain === "") return true;
  return email.toLowerCase().endsWith("@" + allowedDomain);
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  providers: [
    // Acepta AUTH_GOOGLE_* (nombre oficial de Auth.js) o GOOGLE_CLIENT_* como alternativa.
    Google({
      clientId: process.env.AUTH_GOOGLE_ID || process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET || process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  session: { strategy: "database" },
  trustHost: true,
  pages: { signIn: "/", error: "/" },
  callbacks: {
    // Primer ingreso con Google = registro automático.
    signIn({ user, profile }) {
      const email = profile?.email ?? user.email;
      if (profile && profile.email_verified === false) return false;
      return isAllowedEmail(email);
    },
    // Solo lo necesario: no exponer sessionToken/userId en /api/auth/session.
    session({ session, user }) {
      const { name, email, image } = session.user;
      return { user: { id: user.id, name, email, image }, expires: session.expires } as typeof session;
    },
  },
});

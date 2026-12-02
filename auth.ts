import { timingSafeEqual } from "node:crypto";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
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

function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

/** Correo con el que entra el admin por usuario/contraseña: el primero de ADMIN_EMAILS. */
function adminLoginEmail() {
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).find(Boolean) ?? null;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  providers: [
    // Acepta AUTH_GOOGLE_* (nombre oficial de Auth.js) o GOOGLE_CLIENT_* como alternativa.
    Google({
      clientId: process.env.AUTH_GOOGLE_ID || process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET || process.env.GOOGLE_CLIENT_SECRET,
    }),
    // Acceso de administrador con usuario y contraseña (ADMIN_USERNAME / ADMIN_PASSWORD).
    Credentials({
      id: "admin",
      name: "Administrador",
      credentials: { username: {}, password: {} },
      async authorize(creds) {
        const expectedUser = process.env.ADMIN_USERNAME;
        const expectedPass = process.env.ADMIN_PASSWORD;
        const email = adminLoginEmail();
        if (!expectedUser || !expectedPass || !email) return null;
        const username = String(creds?.username ?? "").trim();
        const password = String(creds?.password ?? "");
        if (!safeEqual(username, expectedUser) || !safeEqual(password, expectedPass)) return null;
        return db.user.upsert({
          where: { email },
          update: {},
          create: { email, name: "Administrador", acceptedLey29733: true, onboarded: true },
        });
      },
    }),
  ],
  // JWT es obligatorio para el acceso con usuario/contraseña.
  session: { strategy: "jwt" },
  trustHost: true,
  pages: { signIn: "/", error: "/" },
  callbacks: {
    // Primer ingreso con Google = registro automático.
    signIn({ user, account, profile }) {
      if (account?.provider === "admin") return true;
      const email = profile?.email ?? user.email;
      if (profile && profile.email_verified === false) return false;
      return isAllowedEmail(email);
    },
    jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    // Solo lo necesario: no exponer datos internos en /api/auth/session.
    session({ session, token }) {
      const { name, email, image } = session.user;
      return { user: { id: token.sub!, name, email, image }, expires: session.expires } as typeof session;
    },
  },
});

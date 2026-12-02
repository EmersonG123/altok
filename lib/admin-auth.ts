import "server-only";
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { db } from "@/lib/db";

const scrypt = promisify(scryptCb) as (pwd: string, salt: Buffer, len: number) => Promise<Buffer>;

/** Contraseña inicial del acceso admin. Se cambia desde Panel Administrador → Cuenta. */
export const DEFAULT_ADMIN_PASSWORD = "admin123";

export const adminUsername = () => (process.env.ADMIN_USERNAME || "admin").trim();

/** El acceso por usuario/contraseña entra como el primer correo de ADMIN_EMAILS. */
export function adminLoginEmail() {
  return (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).find(Boolean) ?? null;
}

export function safeEqual(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

/** Compara contra el hash guardado o, si aún no se cambió, contra la contraseña inicial. */
export async function checkAdminPassword(password: string, storedHash: string | null) {
  if (!storedHash) return safeEqual(password, DEFAULT_ADMIN_PASSWORD);
  const [algo, salt, hash] = storedHash.split("$");
  if (algo !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await scrypt(password, Buffer.from(salt, "base64"), expected.length);
  return timingSafeEqual(actual, expected);
}

export async function getAdminAccount() {
  const email = adminLoginEmail();
  if (!email) return null;
  return db.user.findUnique({ where: { email }, select: { id: true, email: true, passwordHash: true } });
}

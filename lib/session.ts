import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { YAPE } from "@/lib/constants";
import { adminLoginEmail } from "@/lib/admin-auth";

/** Correos con acceso a la Vista Administrador (reemplaza la clave fija "12345" del APK). */
export function isAdminEmail(email: string) {
  if (email.toLowerCase() === adminLoginEmail()) return true;
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());
}

export const getCurrentUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await db.user.findUnique({ where: { id: session.user.id } });
  if (!user) return null;
  return { ...user, isAdmin: isAdminEmail(user.email) };
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Para páginas de alumno: exige sesión y perfil completo. */
export async function requireUser(opts: { onboarded?: boolean } = { onboarded: true }) {
  const user = await getCurrentUser();
  if (!user) redirect("/");
  if (opts.onboarded && !user.onboarded) redirect("/onboarding");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser({ onboarded: false });
  if (!user.isAdmin) redirect("/pendientes");
  return user;
}

export type Subscription =
  | { kind: "free" }
  | { kind: "pending" }
  | { kind: "active"; daysRemaining: number };

export async function getSubscription(user: CurrentUser): Promise<Subscription> {
  if (user.subscriptionUntil && user.subscriptionUntil.getTime() > Date.now()) {
    const days = Math.ceil((user.subscriptionUntil.getTime() - Date.now()) / 86_400_000);
    return { kind: "active", daysRemaining: Math.min(days, YAPE.dias) };
  }
  const pending = await db.yapePayment.count({ where: { userId: user.id, status: "PENDING" } });
  return pending > 0 ? { kind: "pending" } : { kind: "free" };
}

/** Notificaciones del alumno: avisos generales + personales. */
export async function getNotifications(user: CurrentUser) {
  const list = await db.notification.findMany({
    where: { OR: [{ userId: null }, { userId: user.id }], createdAt: { gte: user.createdAt } },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return list.map((n) => ({ ...n, isRead: n.createdAt <= user.notificationsReadAt }));
}

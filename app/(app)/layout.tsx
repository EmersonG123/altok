import { requireUser, getNotifications, getSubscription } from "@/lib/session";
import { getStudentTasks, urgentAlerts } from "@/lib/data";
import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";
import { SECCION } from "@/lib/constants";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser({ onboarded: false });
  const [stored, tasks, subscription] = await Promise.all([
    getNotifications(user),
    user.onboarded ? getStudentTasks(user) : Promise.resolve([]),
    getSubscription(user),
  ]);
  const notifications = [...urgentAlerts(tasks, user.notificationsReadAt), ...stored]
    .sort((a, b) => +b.createdAt - +a.createdAt)
    .map((n) => ({ id: n.id, title: n.title, message: n.message, isCritical: n.isCritical, isRead: n.isRead, createdAt: n.createdAt.toISOString() }));

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col pb-24">
      <AppHeader
        name={user.name ?? user.email.split("@")[0]}
        email={user.email}
        image={user.image}
        profileLine={`Serie 100 · ${SECCION[user.seccion]}`}
        isAdmin={user.isAdmin}
        subscription={subscription}
        notifications={notifications}
      />
      <main className="flex-1 px-4 pt-4">{children}</main>
      <BottomNav isAdmin={user.isAdmin} />
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout, markNotificationsRead } from "@/app/actions";
import { Icon, Logo } from "@/components/ui";
import { Modal } from "@/components/modal";
import { timeAgo } from "@/lib/dates";
import type { Subscription } from "@/lib/session";

type Notif = { id: string; title: string; message: string; isCritical: boolean; isRead: boolean; createdAt: string };

export function AppHeader(props: {
  name: string;
  email: string;
  image: string | null;
  profileLine: string;
  isAdmin: boolean;
  subscription: Subscription;
  notifications: Notif[];
}) {
  const path = usePathname();
  const inAdmin = path.startsWith("/admin");
  const [openNotifs, setOpenNotifs] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);
  const [pending, start] = useTransition();
  const unread = props.notifications.filter((n) => !n.isRead).length;
  const first = props.name.split(" ")[0];

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur">
      <div className="flex items-center gap-3 px-4 py-3">
        <Logo size={36} />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold tracking-wider text-denim">
            AltoK <span className="text-slate-400">|</span> UNSCH
          </p>
          <p className="truncate text-sm font-semibold text-navy-900">
            {inAdmin ? "Panel Admin · AltoK - UNSCH" : `Hola, ${first}`}
          </p>
        </div>

        {props.isAdmin && (
          <Link
            href={inAdmin ? "/pendientes" : "/admin"}
            title={inAdmin ? "Cambiar a vista Estudiante" : "Cambiar a vista Admin"}
            className={`hidden rounded-full px-3 py-1.5 text-xs font-semibold sm:inline-flex ${
              inAdmin ? "bg-denim text-white" : "bg-denim-soft text-denim-dark"
            }`}
          >
            {inAdmin ? "Admin" : "Estudiante"} ⇄
          </Link>
        )}

        <button
          onClick={() => setOpenNotifs(true)}
          aria-label="Centro de notificaciones"
          className="relative rounded-full p-2 text-slate-600 hover:bg-surface-alt"
        >
          <Icon name="bell" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-[#25D366] px-1 text-[10px] font-bold text-white ring-2 ring-card">
              {unread}
            </span>
          )}
        </button>

        <button onClick={() => setOpenMenu(true)} aria-label="Perfil académico" className="rounded-full">
          {props.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={props.image} alt="" className="size-9 rounded-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <span className="flex size-9 items-center justify-center rounded-full bg-denim text-sm font-bold text-white">
              {first[0]?.toUpperCase()}
            </span>
          )}
        </button>
      </div>

      {!inAdmin && <SubscriptionBar subscription={props.subscription} />}

      <Modal open={openNotifs} onClose={() => setOpenNotifs(false)} title="Centro de Notificaciones">
        <p className="-mt-3 mb-4 text-xs text-slate-500">Alertas automáticas de &lt;24h y cambios críticos de horario/aula</p>
        {props.notifications.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No tienes notificaciones nuevas.</p>
        ) : (
          <ul className="space-y-2">
            {props.notifications.map((n) => (
              <li
                key={n.id}
                className={`rounded-xl border p-3 ${
                  n.isCritical ? "border-red-soft bg-red-soft/50" : "border-line bg-card"
                } ${n.isRead ? "opacity-70" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-semibold ${n.isCritical ? "text-red-dark" : "text-navy-900"}`}>
                    {!n.isRead && <span className="mr-1.5 inline-block size-2 rounded-full bg-[#25D366]" />}
                    {n.title}
                  </p>
                  <span className="shrink-0 text-[11px] text-slate-500">{timeAgo(new Date(n.createdAt))}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{n.message}</p>
              </li>
            ))}
          </ul>
        )}
        {unread > 0 && (
          <button
            className="btn-outline mt-4 w-full"
            disabled={pending}
            onClick={() => start(() => markNotificationsRead())}
          >
            Marcar leídas
          </button>
        )}
      </Modal>

      <Modal open={openMenu} onClose={() => setOpenMenu(false)} title="Perfil académico">
        <div className="space-y-1 text-sm">
          <p className="font-semibold text-navy-900">{props.name}</p>
          <p className="text-slate-500">{props.email}</p>
          <p className="text-slate-500">{props.profileLine}</p>
        </div>
        <div className="mt-5 space-y-2">
          <Link href="/onboarding" className="btn-outline w-full" onClick={() => setOpenMenu(false)}>
            <Icon name="edit" className="size-4" /> Editar sección, especialidad y cursos
          </Link>
          {props.isAdmin && (
            <Link href={inAdmin ? "/pendientes" : "/admin"} className="btn-outline w-full" onClick={() => setOpenMenu(false)}>
              <Icon name="shield" className="size-4" /> {inAdmin ? "Ir a vista Estudiante" : "Ir a vista Admin"}
            </Link>
          )}
          <form action={logout}>
            <button className="btn w-full text-red-dark hover:bg-red-soft">
              <Icon name="logout" className="size-4" /> Cerrar sesión
            </button>
          </form>
        </div>
      </Modal>
    </header>
  );
}

function SubscriptionBar({ subscription }: { subscription: Subscription }) {
  if (subscription.kind === "active")
    return (
      <div className="flex items-center gap-2 bg-green-soft px-4 py-1.5 text-xs font-semibold text-green-dark">
        <Icon name="check" className="size-3.5" /> Suscripción Activa · Vence en {subscription.daysRemaining} días
      </div>
    );
  if (subscription.kind === "pending")
    return (
      <div className="flex items-center gap-2 bg-amber-soft px-4 py-1.5 text-xs font-semibold text-amber-dark">
        <Icon name="clock" className="size-3.5" /> Verificación Yape pendiente (máx. 24 horas)
      </div>
    );
  return (
    <Link href="/recursos" className="flex items-center justify-between bg-yape-soft px-4 py-1.5 text-xs font-semibold text-yape">
      <span>Estado de suscripción: Gratuita · Vista previa de recursos</span>
      <span className="rounded-full bg-yape px-2 py-0.5 text-white">Activar Yape S/ 10</span>
    </Link>
  );
}

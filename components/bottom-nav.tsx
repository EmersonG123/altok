"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui";

export function BottomNav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  const items = [
    { href: "/pendientes", label: "Pendientes", icon: "list" as const },
    { href: "/recursos", label: "Recursos", icon: "book" as const },
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: "shield" as const }] : []),
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl">
        {items.map((it) => {
          const on = path.startsWith(it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-semibold ${on ? "text-denim" : "text-slate-500"}`}
            >
              <span className={`rounded-full px-5 py-1 ${on ? "bg-denim-soft" : ""}`}>
                <Icon name={it.icon} />
              </span>
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

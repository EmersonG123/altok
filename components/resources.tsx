"use client";

import { useMemo, useState } from "react";
import type { ResourceCategory, ResourceFormat } from "@prisma/client";
import { RESOURCE_CATEGORY, YAPE } from "@/lib/constants";
import type { Subscription } from "@/lib/session";
import { Icon } from "@/components/ui";
import { Modal } from "@/components/modal";
import { YapeDialog } from "@/components/yape-dialog";

export type Res = {
  id: string;
  title: string;
  courseName: string;
  unitLabel: string;
  category: ResourceCategory;
  format: ResourceFormat;
  authorLabel: string;
  pagesCount: number;
  page1Content: string;
  lockedPages: string[];
  url: string | null;
  fileName: string | null;
  videoDuration: string | null;
};

export function Resources({ resources, subscription, email }: { resources: Res[]; subscription: Subscription; email: string }) {
  const [category, setCategory] = useState<ResourceCategory | null>(null);
  const [course, setCourse] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Res | null>(null);
  const [yapeOpen, setYapeOpen] = useState(false);
  const unlocked = subscription.kind === "active";

  const courses = useMemo(() => [...new Set(resources.map((r) => r.courseName))], [resources]);
  const list = resources.filter((r) => (!category || r.category === category) && (!course || r.courseName === course));

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-navy-900">AltoK - UNSCH · Biblioteca Educación Secundaria</h1>
      </div>

      <SubscriptionBanner subscription={subscription} onActivate={() => setYapeOpen(true)} />

      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        <button className={category === null ? "chip-on" : "chip"} onClick={() => setCategory(null)}>
          Todas las categorías
        </button>
        {(Object.keys(RESOURCE_CATEGORY) as ResourceCategory[]).map((c) => (
          <button key={c} className={category === c ? "chip-on" : "chip"} onClick={() => setCategory(c)}>
            {RESOURCE_CATEGORY[c]}
          </button>
        ))}
      </div>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        <button className={course === null ? "chip-on" : "chip"} onClick={() => setCourse(null)}>
          Todos los cursos
        </button>
        {courses.map((c) => (
          <button key={c} className={course === c ? "chip-on" : "chip"} onClick={() => setCourse(c)}>
            {c}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="card px-6 py-10 text-center text-sm text-slate-500">No hay recursos en esta categoría</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {list.map((r) => (
            <ResourceCard key={r.id} r={r} unlocked={unlocked} onOpen={() => setViewing(r)} />
          ))}
        </div>
      )}

      <ResourceViewer
        r={viewing}
        unlocked={unlocked}
        email={email}
        onClose={() => setViewing(null)}
        onUnlock={() => {
          setViewing(null);
          setYapeOpen(true);
        }}
      />
      <YapeDialog open={yapeOpen} onClose={() => setYapeOpen(false)} />
    </div>
  );
}

function SubscriptionBanner({ subscription, onActivate }: { subscription: Subscription; onActivate: () => void }) {
  if (subscription.kind === "active")
    return (
      <div className="card border-green/40 bg-green-soft p-4">
        <p className="font-bold text-green-dark">Suscripción Activa · Vence en {subscription.daysRemaining} días</p>
        <p className="mt-1 text-sm text-green-dark/80">Visor AltoK - UNSCH habilitado con marca de agua institucional.</p>
      </div>
    );
  if (subscription.kind === "pending")
    return (
      <div className="card border-amber/40 bg-amber-soft p-4">
        <p className="font-bold text-amber-dark">Verificación pendiente (Plazo máximo: 24 horas)</p>
        <p className="mt-1 text-sm text-amber-dark/80">
          Tu comprobante Yape a {YAPE.titular} está en revisión. Te avisaremos en el centro de notificaciones.
        </p>
      </div>
    );
  return (
    <div className="card overflow-hidden border-yape/30 bg-gradient-to-br from-yape to-[#4c1159] p-5 text-white">
      <p className="text-xs font-bold tracking-wider text-yape-teal">SUSCRIPCIÓN YAPE - {YAPE.monto} / MES</p>
      <p className="mt-1 text-lg font-bold leading-snug">Desbloquea exámenes pasados, apuntes PDF, balotarios y video clases completas</p>
      <button onClick={onActivate} className="btn mt-4 bg-yape-teal text-navy-900 hover:brightness-105">
        Activar Yape S/ 10
      </button>
    </div>
  );
}

function ResourceCard({ r, unlocked, onOpen }: { r: Res; unlocked: boolean; onOpen: () => void }) {
  const isVideo = r.format === "VIDEO";
  return (
    <article className="card flex flex-col p-4">
      <div className="flex items-start gap-3">
        <span className={`rounded-xl p-2.5 ${isVideo ? "bg-yape-soft text-yape" : "bg-red-soft text-red-dark"}`}>
          <Icon name={isVideo ? "play" : "file"} />
        </span>
        <div className="min-w-0 flex-1">
          <span className="pill bg-denim-soft text-denim-dark">{RESOURCE_CATEGORY[r.category]}</span>
          <h3 className="mt-1.5 font-bold leading-snug text-navy-900">{r.title}</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            {r.courseName} · {r.unitLabel}
          </p>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        {r.authorLabel} · {isVideo ? `Duración ${r.videoDuration}` : `${r.pagesCount} páginas`}
      </p>
      <button onClick={onOpen} className={`mt-3 w-full ${unlocked ? "btn-primary" : "btn-outline"}`}>
        {isVideo ? (
          <>
            <Icon name={unlocked ? "play" : "lock"} className="size-4" />
            {unlocked ? `Reproducir (${r.videoDuration})` : `Vista previa bloqueada (${r.videoDuration})`}
          </>
        ) : unlocked ? (
          <>
            <Icon name="file" className="size-4" /> Completo ({r.pagesCount} pág.)
          </>
        ) : (
          <>
            <Icon name="file" className="size-4" /> Vista previa (Pág. 1)
          </>
        )}
      </button>
    </article>
  );
}

function Watermark({ email }: { email: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden>
      <div className="absolute -inset-1/2 flex rotate-[-30deg] flex-col justify-around">
        {Array.from({ length: 12 }).map((_, i) => (
          <p key={i} className="whitespace-nowrap text-sm font-bold text-navy-900/[0.07]">
            {Array.from({ length: 6 }).map(() => `${email} · AltoK - UNSCH`).join("     ")}
          </p>
        ))}
      </div>
    </div>
  );
}

function ResourceViewer({
  r,
  unlocked,
  email,
  onClose,
  onUnlock,
}: {
  r: Res | null;
  unlocked: boolean;
  email: string;
  onClose: () => void;
  onUnlock: () => void;
}) {
  if (!r) return null;
  const isVideo = r.format === "VIDEO";
  const isPlayable = !!r.url && /^https?:\/\//.test(r.url);

  return (
    <Modal open onClose={onClose} wide title={isVideo ? `Reproductor integrado · ${r.title}` : `Visor PDF AltoK: ${r.title}`}>
      <div className="mb-3 flex flex-wrap gap-2 text-[11px] font-semibold">
        <span className="pill bg-surface-alt text-slate-600">Sin descarga libre</span>
        <span className="pill bg-surface-alt text-slate-600">Solo lectura in-app</span>
        {!unlocked && !isVideo && <span className="pill bg-amber-soft text-amber-dark">Vista previa gratuita: Página 1 de {r.pagesCount}</span>}
      </div>

      {isVideo && (
        <div className="relative mb-4 aspect-video overflow-hidden rounded-xl bg-navy-900" onContextMenu={(e) => e.preventDefault()}>
          {unlocked && isPlayable ? (
            <video src={r.url!} controls controlsList="nodownload" disablePictureInPicture className="size-full" />
          ) : (
            <div className="flex size-full flex-col items-center justify-center p-6 text-center text-white">
              <Icon name={unlocked ? "play" : "lock"} className="size-10 text-yape-teal" />
              <p className="mt-3 font-bold">{unlocked ? "Clase grabada" : "Video exclusivo para suscriptores"}</p>
              <p className="mt-1 text-sm text-white/70">
                {unlocked
                  ? `Fuente protegida: ${r.fileName ?? "clase.mp4"}`
                  : "Activa tu suscripción para ver la clase completa con reproductor integrado."}
              </p>
            </div>
          )}
          <div className="pointer-events-none absolute right-2 top-2 rounded bg-black/40 px-2 py-0.5 text-[10px] text-white/80">{email}</div>
        </div>
      )}

      <div className="space-y-3" onContextMenu={(e) => e.preventDefault()}>
        <Page n={1} total={r.pagesCount} email={email} title={isVideo ? "Temario de la clase" : undefined}>
          {r.page1Content}
        </Page>
        {unlocked
          ? r.lockedPages.map((p, i) => (
              <Page key={i} n={i + 2} total={r.pagesCount} email={email}>
                {p}
              </Page>
            ))
          : (
            <div className="relative overflow-hidden rounded-xl border border-dashed border-yape/40 bg-yape-soft p-6 text-center">
              <Icon name="lock" className="mx-auto size-8 text-yape" />
              <p className="mt-2 font-bold text-yape">Contenido exclusivo para suscriptores</p>
              <p className="mt-1 text-sm text-slate-600">
                Accede a todas las páginas de balotarios, apuntes PDF, videos y exámenes resueltos sin descargas libres.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Desbloquea todos los videos explicativos y PDFs de la Serie 100 por {YAPE.monto} al mes.
              </p>
              <button className="btn-yape mt-4" onClick={onUnlock}>
                Desbloquear con Suscripción Mensual - {YAPE.monto}
              </button>
            </div>
          )}
        {unlocked && !isVideo && isPlayable && (
          <a href={r.url!} target="_blank" rel="noreferrer" className="btn-outline w-full">
            <Icon name="file" className="size-4" /> Abrir documento original
          </a>
        )}
      </div>
    </Modal>
  );
}

function Page({ n, total, email, title, children }: { n: number; total: number; email: string; title?: string; children: string }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-white p-5 select-none">
      <Watermark email={email} />
      {title && <p className="mb-2 text-xs font-bold uppercase tracking-wide text-denim">{title}</p>}
      <pre className="relative whitespace-pre-wrap font-sans text-sm leading-relaxed text-navy-800">{children}</pre>
      <p className="relative mt-4 text-right text-[11px] text-slate-400">
        Pág. {n} de {total} · AltoK - UNSCH
      </p>
    </div>
  );
}

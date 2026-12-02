"use client";

import { useMemo, useState, useTransition } from "react";
import type { EvaluationType } from "@prisma/client";
import { toggleTaskCompletion } from "@/app/actions";
import { EVALUATION_TYPE } from "@/lib/constants";
import { URGENCY, computeUrgency, dayKey, formatDateTime, formatRemaining, formatShortDayMonth, type Urgency } from "@/lib/dates";
import { Icon, URGENCY_STYLE } from "@/components/ui";
import { ErrorReportDialog } from "@/components/error-report-dialog";

export type DashTask = {
  id: string;
  courseName: string;
  evaluationType: EvaluationType;
  due: number;
  classroom: string;
  description: string;
  published: number;
  auditChangeLabel: string | null;
  isCompleted: boolean;
};

type Tab = "LIST" | "CALENDAR" | "HISTORY";
const TABS: { id: Tab; label: string }[] = [
  { id: "LIST", label: "Semáforo" },
  { id: "CALENDAR", label: "Calendario" },
  { id: "HISTORY", label: "Historial" },
];

export function Dashboard({ tasks, courses, now }: { tasks: DashTask[]; courses: string[]; now: number }) {
  const [tab, setTab] = useState<Tab>("LIST");
  const [course, setCourse] = useState<string | null>(null);
  const [reporting, setReporting] = useState<DashTask | null>(null);

  const filtered = useMemo(() => tasks.filter((t) => !course || t.courseName === course), [tasks, course]);
  const active = useMemo(
    () =>
      filtered
        .filter((t) => computeUrgency(t.due, now) !== "ARCHIVED")
        .sort((a, b) => URGENCY[computeUrgency(a.due, now)].order - URGENCY[computeUrgency(b.due, now)].order || a.due - b.due),
    [filtered, now],
  );
  const archived = useMemo(
    () => filtered.filter((t) => computeUrgency(t.due, now) === "ARCHIVED").sort((a, b) => b.due - a.due),
    [filtered, now],
  );

  const counts = { URGENT: 0, UPCOMING: 0, SCHEDULED: 0 } as Record<Exclude<Urgency, "ARCHIVED">, number>;
  for (const t of active) counts[computeUrgency(t.due, now) as keyof typeof counts]++;

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="grid grid-cols-3 rounded-xl bg-surface-alt p-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-lg py-2 text-sm font-semibold transition ${tab === t.id ? "bg-card text-denim shadow-sm" : "text-slate-500"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filtro por curso */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
        <button className={course === null ? "chip-on" : "chip"} onClick={() => setCourse(null)}>
          Todos
        </button>
        {courses.map((c) => (
          <button key={c} className={course === c ? "chip-on" : "chip"} onClick={() => setCourse(c)}>
            {c}
          </button>
        ))}
      </div>

      {tab === "LIST" && (
        <>
          <div className="grid grid-cols-3 gap-2">
            <SummaryStat level="URGENT" label="Urgente (<24h)" value={counts.URGENT} />
            <SummaryStat level="UPCOMING" label="Próximo (1-3d)" value={counts.UPCOMING} />
            <SummaryStat level="SCHEDULED" label="Programado (4d+)" value={counts.SCHEDULED} />
          </div>
          {active.length === 0 ? (
            <Empty title="Sin pendientes activos" text="No hay evaluaciones pendientes para el filtro seleccionado." />
          ) : (
            <div className="space-y-3">
              {active.map((t) => (
                <TaskCard key={t.id} task={t} now={now} onReport={() => setReporting(t)} />
              ))}
            </div>
          )}
        </>
      )}

      {tab === "CALENDAR" && <CalendarTab tasks={filtered} now={now} onReport={setReporting} />}

      {tab === "HISTORY" && (
        <>
          <p className="text-sm text-slate-600">Historial académico: evaluaciones cuya fecha programada ya finalizó.</p>
          {archived.length === 0 ? (
            <Empty title="Historial vacío" text="Aún no tienes evaluaciones finalizadas." />
          ) : (
            <div className="space-y-3">
              {archived.map((t) => (
                <TaskCard key={t.id} task={t} now={now} onReport={() => setReporting(t)} />
              ))}
            </div>
          )}
        </>
      )}

      <ErrorReportDialog task={reporting} onClose={() => setReporting(null)} />
    </div>
  );
}

function SummaryStat({ level, label, value }: { level: Urgency; label: string; value: number }) {
  const s = URGENCY_STYLE[level];
  return (
    <div className={`rounded-xl p-3 ${s.soft}`}>
      <div className="flex items-center gap-1.5">
        <span className={`size-2.5 rounded-full ${s.dot}`} />
        <span className={`text-2xl font-bold ${s.text}`}>{value}</span>
      </div>
      <p className={`mt-0.5 text-[11px] font-semibold ${s.text}`}>{label}</p>
    </div>
  );
}

function TaskCard({ task, now, onReport }: { task: DashTask; now: number; onReport: () => void }) {
  const level = computeUrgency(task.due, now);
  const s = URGENCY_STYLE[level];
  const [pending, start] = useTransition();
  const [done, setDone] = useState(task.isCompleted);

  return (
    <article className={`card relative overflow-hidden ${done ? "opacity-75" : ""}`}>
      <span className={`absolute inset-y-0 left-0 w-1.5 ${s.bar}`} />
      <div className="space-y-3 p-4 pl-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className={`pill ${s.soft} ${s.text}`}>{URGENCY[level].badge}</span>
            <h3 className={`mt-2 font-bold text-navy-900 ${done ? "line-through" : ""}`}>{task.courseName}</h3>
            <p className="text-sm font-medium text-denim-dark">{EVALUATION_TYPE[task.evaluationType]}</p>
          </div>
          <span className={`shrink-0 text-sm font-bold ${s.text}`}>{formatRemaining(task.due, now)}</span>
        </div>

        <div className="grid gap-1.5 text-sm text-slate-600 sm:grid-cols-2">
          <p className="flex items-center gap-2">
            <Icon name="clock" className="size-4 text-slate-400" />
            <span className="sr-only">Fecha y hora:</span>
            {formatDateTime(task.due)}
          </p>
          <p className="flex items-center gap-2">
            <Icon name="pin" className="size-4 text-slate-400" />
            <span className="sr-only">Aula o pabellón:</span>
            {task.classroom}
          </p>
        </div>

        <p className="text-sm text-slate-600">{task.description}</p>

        {task.auditChangeLabel && (
          <p className="rounded-lg border border-audit-line bg-audit-bg px-3 py-2 text-xs font-medium text-audit-text">
            <b>Cambio auditado:</b> {task.auditChangeLabel}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-navy-800">
            <input
              type="checkbox"
              className="size-4 accent-green"
              checked={done}
              disabled={pending}
              onChange={() => {
                setDone(!done);
                start(() => toggleTaskCompletion(task.id));
              }}
            />
            Completado / estudiado
          </label>
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-slate-400">Publicado: {formatShortDayMonth(task.published)}</span>
            <button onClick={onReport} className="flex items-center gap-1 text-xs font-semibold text-red-dark hover:underline">
              <Icon name="flag" className="size-3.5" /> Reportar error
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function CalendarTab({ tasks, now, onReport }: { tasks: DashTask[]; now: number; onReport: (t: DashTask) => void }) {
  const today = dayKey(now);
  const [y0, m0] = today.split("-").map(Number);
  const [ym, setYm] = useState({ y: y0, m: m0 - 1 });
  const [selected, setSelected] = useState(today);

  const byDay = useMemo(() => {
    const map = new Map<string, DashTask[]>();
    for (const t of tasks) {
      const k = dayKey(t.due);
      map.set(k, [...(map.get(k) ?? []), t]);
    }
    return map;
  }, [tasks]);

  const first = new Date(Date.UTC(ym.y, ym.m, 1));
  const daysInMonth = new Date(Date.UTC(ym.y, ym.m + 1, 0)).getUTCDate();
  const offset = (first.getUTCDay() + 6) % 7; // lunes primero
  const monthLabel = new Intl.DateTimeFormat("es-PE", { month: "long", year: "numeric", timeZone: "UTC" }).format(first);
  const move = (d: number) => setYm(({ y, m }) => ({ y: m + d < 0 ? y - 1 : m + d > 11 ? y + 1 : y, m: (m + d + 12) % 12 }));
  const selectedTasks = (byDay.get(selected) ?? []).sort((a, b) => a.due - b.due);
  const selDate = new Date(selected + "T12:00:00-05:00");

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="mb-3 flex items-center justify-between">
          <button onClick={() => move(-1)} aria-label="Mes anterior" className="rounded-full p-1.5 hover:bg-surface-alt">
            <Icon name="chevL" />
          </button>
          <p className="font-bold capitalize text-navy-900">{monthLabel}</p>
          <button onClick={() => move(1)} aria-label="Mes siguiente" className="rounded-full p-1.5 hover:bg-surface-alt">
            <Icon name="chevR" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
          {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {Array.from({ length: offset }).map((_, i) => (
            <span key={"e" + i} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const key = `${ym.y}-${String(ym.m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`;
            const dayTasks = byDay.get(key) ?? [];
            const isSel = key === selected;
            return (
              <button
                key={key}
                onClick={() => setSelected(key)}
                className={`flex aspect-square flex-col items-center justify-center rounded-lg text-sm transition ${
                  isSel ? "bg-denim text-white" : key === today ? "bg-denim-soft font-bold text-denim-dark" : "hover:bg-surface-alt"
                }`}
              >
                {i + 1}
                <span className="mt-0.5 flex h-1.5 gap-0.5">
                  {dayTasks.slice(0, 3).map((t) => (
                    <span key={t.id} className={`size-1.5 rounded-full ${URGENCY_STYLE[computeUrgency(t.due, now)].dot} ${isSel ? "ring-1 ring-white" : ""}`} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <h3 className="text-sm font-bold text-navy-900">Evaluaciones del {formatShortDayMonth(selDate)}</h3>
      {selectedTasks.length === 0 ? (
        <Empty title="Día libre de evaluaciones" text="No hay entregas o exámenes registrados en esta fecha." />
      ) : (
        <div className="space-y-3">
          {selectedTasks.map((t) => (
            <TaskCard key={t.id} task={t} now={now} onReport={() => onReport(t)} />
          ))}
        </div>
      )}
    </div>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <span className="mb-3 rounded-full bg-green-soft p-3 text-green-dark">
        <Icon name="check" />
      </span>
      <p className="font-bold text-navy-900">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{text}</p>
    </div>
  );
}

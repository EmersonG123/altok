"use client";

import { useActionState, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import type { AuditActionType, EvaluationType, ResourceCategory, ResourceFormat, Seccion, YapeStatus } from "@prisma/client";
import { addResource, changeAdminPassword, resolveErrorReport, reviewYapePayment, saveTask } from "@/app/actions";
import {
  ALL_COURSES,
  AUDIT_ACTION,
  EVALUATION_TYPE,
  RESOURCE_CATEGORY,
  RESOURCE_FORMAT,
  SECCION,
  UNITS,
  YAPE,
  YAPE_STATUS,
} from "@/lib/constants";
import { URGENCY, computeUrgency, dateToLima, formatDateTime, formatRemaining, limaToDate } from "@/lib/dates";
import { Icon, URGENCY_STYLE } from "@/components/ui";
import { Modal } from "@/components/modal";

type Task = {
  id: string;
  courseName: string;
  seccion: Seccion;
  evaluationType: EvaluationType;
  due: number;
  classroom: string;
  description: string;
  auditChangeLabel: string | null;
};
type Report = {
  id: string;
  taskId: string;
  taskCourse: string;
  studentEmail: string;
  reason: string;
  suggestedCorrection: string;
  isResolved: boolean;
  createdAtText: string;
};
type Resource = {
  id: string;
  title: string;
  courseName: string;
  unitLabel: string;
  category: ResourceCategory;
  format: ResourceFormat;
  authorLabel: string;
};
type Payment = {
  id: string;
  operationCode: string;
  amountText: string;
  receiptName: string | null;
  hasReceipt: boolean;
  status: YapeStatus;
  submittedAt: string;
  studentEmail: string;
  studentName: string;
};
type Audit = { id: string; actorEmail: string; actionType: AuditActionType; targetTitle: string; details: string; timestampText: string };

type Tab = "TASKS" | "RESOURCES" | "PAYMENTS" | "AUDIT" | "ACCOUNT";
const TABS: { id: Tab; label: string }[] = [
  { id: "TASKS", label: "Pendientes" },
  { id: "RESOURCES", label: "Recursos" },
  { id: "PAYMENTS", label: "Pagos Yape" },
  { id: "AUDIT", label: "Auditoría" },
  { id: "ACCOUNT", label: "Cuenta" },
];

export function AdminPanel(props: {
  now: number;
  tasks: Task[];
  reports: Report[];
  resources: Resource[];
  payments: Payment[];
  audit: Audit[];
  adminUsername: string;
  usingDefaultPassword: boolean;
}) {
  const [tab, setTab] = useState<Tab>("TASKS");
  const [toast, setToast] = useState<string | null>(null);
  const pendingPayments = props.payments.filter((p) => p.status === "PENDING").length;
  const openReports = props.reports.filter((r) => !r.isResolved).length;

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="space-y-4">
      {props.usingDefaultPassword && tab !== "ACCOUNT" && (
        <button onClick={() => setTab("ACCOUNT")} className="flex w-full items-center gap-2 rounded-xl border border-amber/40 bg-amber-soft px-3 py-2.5 text-left text-sm text-amber-dark transition hover:brightness-95">
          <Icon name="alert" className="size-4 shrink-0" />
          <span className="flex-1">El acceso admin usa la contraseña inicial. <b>Cámbiala ahora</b>.</span>
          <Icon name="chevR" className="size-4" />
        </button>
      )}
      <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4">
        {TABS.map((t) => {
          const badge = t.id === "PAYMENTS" ? pendingPayments : t.id === "TASKS" ? openReports : t.id === "ACCOUNT" && props.usingDefaultPassword ? 1 : 0;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} className={tab === t.id ? "chip-on" : "chip"}>
              {t.label}
              {badge > 0 && <span className="ml-1.5 rounded-full bg-red px-1.5 text-[10px] font-bold text-white">{badge}</span>}
            </button>
          );
        })}
      </div>

      {tab === "TASKS" && <TasksTab tasks={props.tasks} reports={props.reports} now={props.now} notify={notify} />}
      {tab === "RESOURCES" && <ResourcesTab resources={props.resources} notify={notify} />}
      {tab === "PAYMENTS" && <PaymentsTab payments={props.payments} />}
      {tab === "AUDIT" && <AuditTab audit={props.audit} />}
      {tab === "ACCOUNT" && <AccountTab username={props.adminUsername} usingDefault={props.usingDefaultPassword} />}

      {toast && (
        <div className="fixed inset-x-0 bottom-24 z-50 mx-auto w-fit max-w-[90vw] rounded-xl bg-navy-900 px-4 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

// ───────── Pendientes ─────────

function TasksTab({ tasks, reports, now, notify }: { tasks: Task[]; reports: Report[]; now: number; notify: (m: string) => void }) {
  const [editing, setEditing] = useState<Task | "new" | null>(null);
  const [seccion, setSeccion] = useState<Seccion | null>(null);
  const [pending, start] = useTransition();
  const shown = tasks.filter((t) => !seccion || t.seccion === seccion);

  return (
    <div className="space-y-5">
      <button className="btn-primary w-full py-3" onClick={() => setEditing("new")}>
        <Icon name="plus" className="size-4" /> Crear nuevo pendiente Serie 100
      </button>

      {reports.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-bold text-navy-900">Alertas de error enviadas por alumnos ({reports.filter((r) => !r.isResolved).length})</h2>
          <div className="space-y-2">
            {reports.map((r) => {
              const task = tasks.find((t) => t.id === r.taskId);
              return (
                <div key={r.id} className={`card p-3 ${r.isResolved ? "opacity-60" : "border-red-soft"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-navy-900">{r.taskCourse}</p>
                    {r.isResolved ? (
                      <span className="pill bg-green-soft text-green-dark">Revisado</span>
                    ) : (
                      <span className="pill bg-red-soft text-red-dark">Nuevo</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Motivo: <b>{r.reason}</b> · Sugerencia: {r.suggestedCorrection}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Reportado por {r.studentEmail} · {r.createdAtText}
                  </p>
                  {!r.isResolved && (
                    <div className="mt-2 flex gap-2">
                      {task && (
                        <button className="btn-outline px-3 py-1.5 text-xs" onClick={() => setEditing(task)}>
                          Corregir ficha
                        </button>
                      )}
                      <button className="btn-outline px-3 py-1.5 text-xs" disabled={pending} onClick={() => start(() => resolveErrorReport(r.id))}>
                        Marcar revisado
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-navy-900">Pendientes publicados ({shown.length})</h2>
          <div className="flex gap-1">
            <button className={seccion === null ? "chip-on" : "chip"} onClick={() => setSeccion(null)}>
              Todas
            </button>
            {(Object.keys(SECCION) as Seccion[]).map((s) => (
              <button key={s} className={seccion === s ? "chip-on" : "chip"} onClick={() => setSeccion(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          {shown.map((t) => {
            const level = computeUrgency(t.due, now);
            const s = URGENCY_STYLE[level];
            return (
              <div key={t.id} className="card relative overflow-hidden p-3 pl-4">
                <span className={`absolute inset-y-0 left-0 w-1 ${s.bar}`} />
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-navy-900">
                      {t.courseName} <span className="font-normal text-slate-500">· {SECCION[t.seccion]}</span>
                    </p>
                    <p className="text-xs text-slate-600">
                      {EVALUATION_TYPE[t.evaluationType]} · {formatDateTime(t.due)} · {t.classroom}
                    </p>
                    {t.auditChangeLabel && <p className="mt-1 text-[11px] font-medium text-audit-text">{t.auditChangeLabel}</p>}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className={`pill ${s.soft} ${s.text}`}>{URGENCY[level].label}</span>
                    <button className="flex items-center gap-1 text-xs font-semibold text-denim" onClick={() => setEditing(t)}>
                      <Icon name="edit" className="size-3.5" /> Editar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {editing && (
        <TaskForm
          key={editing === "new" ? "new" : editing.id}
          task={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(m) => {
            setEditing(null);
            notify(m);
          }}
        />
      )}
    </div>
  );
}

function TaskForm({ task, onClose, onSaved }: { task: Task | null; onClose: () => void; onSaved: (m: string) => void }) {
  const init = task ? dateToLima(task.due) : dateToLima(Date.now() + 3 * 86_400_000);
  const [f, setF] = useState({
    courseName: task?.courseName ?? ALL_COURSES[0],
    seccion: task?.seccion ?? ("A" as Seccion),
    evaluationType: task?.evaluationType ?? ("EXAMEN_PARCIAL" as EvaluationType),
    date: init.date,
    time: task ? init.time : "08:00",
    classroom: task?.classroom ?? "Pabellón Educación - Aula 204",
    description: task?.description ?? "Evaluación presencial Serie 100. Llevar DNI y materiales permitidos.",
    notifyAll: !!task,
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  const due = limaToDate(f.date, f.time).getTime();
  const level = isNaN(due) ? null : computeUrgency(due);

  return (
    <Modal open onClose={onClose} title={task ? "Editar Pendiente (Auditado)" : "Nuevo Pendiente Académico"}>
      <div className="space-y-3">
        <p className="rounded-lg bg-denim-soft px-3 py-2 text-xs font-semibold text-denim-dark">Escuela: Educación Secundaria</p>
        <div>
          <label className="label">Sección</label>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(SECCION) as Seccion[]).map((s) => (
              <button key={s} type="button" onClick={() => set("seccion", s)} className={f.seccion === s ? "chip-on py-2" : "chip py-2"}>
                {SECCION[s]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label">Curso Serie 100 (Base y Especialidades)</label>
          <select className="input" value={f.courseName} onChange={(e) => set("courseName", e.target.value)}>
            {ALL_COURSES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Tipo de actividad</label>
          <select className="input" value={f.evaluationType} onChange={(e) => set("evaluationType", e.target.value as EvaluationType)}>
            {(Object.keys(EVALUATION_TYPE) as EvaluationType[]).map((t) => (
              <option key={t} value={t}>
                {EVALUATION_TYPE[t]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Fecha y hora de entrega/evaluación (hora Perú)</label>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" className="input" value={f.date} onChange={(e) => set("date", e.target.value)} />
            <input type="time" className="input" value={f.time} onChange={(e) => set("time", e.target.value)} />
          </div>
          {level && (
            <p className={`mt-1.5 text-xs font-semibold ${URGENCY_STYLE[level].text}`}>
              Vista previa Semáforo: {URGENCY[level].badge} ·{" "}
              {level === "ARCHIVED" ? "Fecha pasada · Irá al Historial" : `Tiempo restante: ${formatRemaining(due)}`}
            </p>
          )}
        </div>
        <div>
          <label className="label">Aula / Pabellón</label>
          <input className="input" value={f.classroom} onChange={(e) => set("classroom", e.target.value)} />
        </div>
        <div>
          <label className="label">Indicaciones clave</label>
          <textarea className="input min-h-20" value={f.description} onChange={(e) => set("description", e.target.value)} />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-navy-800">
          <input type="checkbox" className="size-4 accent-denim" checked={f.notifyAll} onChange={(e) => set("notifyAll", e.target.checked)} />
          Notificar cambio crítico a todos los alumnos
        </label>
        {error && <p className="text-sm text-red-dark">{error}</p>}
        <div className="flex gap-2 pt-1">
          <button className="btn-outline flex-1" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="btn-primary flex-1"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await saveTask({ id: task?.id, ...f });
                if (res.error) setError(res.error);
                else onSaved(res.ok!);
              })
            }
          >
            {task ? "Guardar cambios" : "Publicar"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ───────── Recursos ─────────

function ResourcesTab({ resources, notify }: { resources: Resource[]; notify: (m: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3">
      <button className="btn-primary w-full py-3" onClick={() => setOpen(true)}>
        <Icon name="upload" className="size-4" /> Subir apunte / examen PDF / videos
      </button>
      <h2 className="text-sm font-bold text-navy-900">Recursos publicados en catálogo ({resources.length})</h2>
      <div className="space-y-2">
        {resources.map((r) => (
          <div key={r.id} className="card flex items-center gap-3 p-3">
            <span className={`rounded-lg p-2 ${r.format === "VIDEO" ? "bg-yape-soft text-yape" : "bg-red-soft text-red-dark"}`}>
              <Icon name={r.format === "VIDEO" ? "play" : "file"} className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-navy-900">{r.title}</p>
              <p className="truncate text-xs text-slate-500">
                {r.courseName} · {r.unitLabel} · {RESOURCE_CATEGORY[r.category]} · {r.authorLabel}
              </p>
            </div>
          </div>
        ))}
      </div>
      {open && (
        <ResourceForm
          onClose={() => setOpen(false)}
          onSaved={(m) => {
            setOpen(false);
            notify(m);
          }}
        />
      )}
    </div>
  );
}

function ResourceForm({ onClose, onSaved }: { onClose: () => void; onSaved: (m: string) => void }) {
  const [f, setF] = useState({
    format: "PDF" as ResourceFormat,
    title: "",
    courseName: ALL_COURSES[0],
    unitLabel: UNITS[0],
    category: "APUNTES" as ResourceCategory,
    url: "",
    duration: "",
    summary: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const isVideo = f.format === "VIDEO";

  return (
    <Modal open onClose={onClose} title="Subir apunte / PDF / video">
      <div className="space-y-3">
        <div>
          <label className="label">Formato del recurso</label>
          <div className="grid grid-cols-2 gap-2">
            {(["PDF", "VIDEO"] as ResourceFormat[]).map((fm) => (
              <button key={fm} type="button" onClick={() => set("format", fm)} className={f.format === fm ? "chip-on py-2" : "chip py-2"}>
                {fm === "PDF" ? "Documento PDF" : "Video / Clase"}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label">Título del recurso *</label>
          <input
            className="input"
            placeholder={isVideo ? "Ej. Video clase: Epistemología en 15 min" : "Ej. Balotario Parcial Unidad II"}
            value={f.title}
            onChange={(e) => set("title", e.target.value)}
          />
        </div>
        <div>
          <label className="label">Curso de Educación Secundaria</label>
          <select className="input" value={f.courseName} onChange={(e) => set("courseName", e.target.value)}>
            {ALL_COURSES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label">Unidad</label>
            <select className="input" value={f.unitLabel} onChange={(e) => set("unitLabel", e.target.value)}>
              {UNITS.map((u) => (
                <option key={u}>{u}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Categoría</label>
            <select className="input" value={f.category} onChange={(e) => set("category", e.target.value as ResourceCategory)}>
              {(Object.keys(RESOURCE_CATEGORY) as ResourceCategory[]).map((c) => (
                <option key={c} value={c}>
                  {RESOURCE_CATEGORY[c]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label">{isVideo ? "Enlace del video (mp4, Drive, YouTube…) *" : "Enlace del PDF (Drive, OneDrive…) *"}</label>
          <input
            className="input"
            placeholder={isVideo ? "https://altok.unsch.edu.pe/clase.mp4" : "https://drive.google.com/…"}
            value={f.url}
            onChange={(e) => set("url", e.target.value)}
          />
        </div>
        {isVideo && (
          <div>
            <label className="label">Duración (mm:ss)</label>
            <input className="input" placeholder="15:00" value={f.duration} onChange={(e) => set("duration", e.target.value)} />
          </div>
        )}
        <div>
          <label className="label">{isVideo ? "Temario o guía del video (opcional)" : "Resumen / página 1 visible (opcional)"}</label>
          <textarea
            className="input min-h-24"
            placeholder="Temas clave incluidos en el material..."
            value={f.summary}
            onChange={(e) => set("summary", e.target.value)}
          />
          <p className="mt-1 text-[11px] text-slate-500">Esta parte se muestra gratis como vista previa. {RESOURCE_FORMAT[f.format]}.</p>
        </div>
        {error && <p className="text-sm text-red-dark">{error}</p>}
        <div className="flex gap-2 pt-1">
          <button className="btn-outline flex-1" onClick={onClose}>
            Cancelar
          </button>
          <button
            className="btn-primary flex-1"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await addResource(f);
                if (res.error) setError(res.error);
                else onSaved(res.ok!);
              })
            }
          >
            {isVideo ? "Publicar video" : "Publicar PDF"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ───────── Pagos Yape ─────────

function PaymentsTab({ payments }: { payments: Payment[] }) {
  const [pending, start] = useTransition();
  const [receipt, setReceipt] = useState<Payment | null>(null);
  const STATUS_STYLE: Record<YapeStatus, string> = {
    PENDING: "bg-amber-soft text-amber-dark",
    APPROVED: "bg-green-soft text-green-dark",
    REJECTED: "bg-red-soft text-red-dark",
  };

  return (
    <div className="space-y-3">
      <p className="rounded-xl bg-yape-soft p-3 text-xs text-yape">
        Validación manual de suscripciones Yape ({YAPE.titular} · {YAPE.monto}/mes). Al aprobar, la cuenta pasa a Suscripción Activa por{" "}
        {YAPE.dias} días.
      </p>
      {payments.length === 0 && <p className="card p-6 text-center text-sm text-slate-500">Sin pagos registrados.</p>}
      {payments.map((p) => (
        <div key={p.id} className="card p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-semibold text-navy-900">{p.studentName}</p>
              <p className="truncate text-xs text-slate-500">{p.studentEmail}</p>
            </div>
            <span className={`pill ${STATUS_STYLE[p.status]}`}>{YAPE_STATUS[p.status]}</span>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-slate-500">Código de Operación</dt>
              <dd className="font-mono font-bold text-navy-900">{p.operationCode}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Monto</dt>
              <dd className="font-bold text-navy-900">{p.amountText}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-slate-500">Comprobante adjunto</dt>
              <dd>
                {p.hasReceipt ? (
                  <button className="font-semibold text-denim underline" onClick={() => setReceipt(p)}>
                    {p.receiptName ?? "Ver captura"}
                  </button>
                ) : (
                  <span className="text-slate-400">{p.receiptName ?? "Sin captura"}</span>
                )}{" "}
                · {p.submittedAt}
              </dd>
            </div>
          </dl>
          {p.status === "PENDING" && (
            <div className="mt-3 flex gap-2">
              <button className="btn flex-1 bg-green text-white hover:bg-green-dark" disabled={pending} onClick={() => start(() => reviewYapePayment(p.id, true))}>
                Aprobar ({YAPE.dias} días)
              </button>
              <button className="btn flex-1 border border-red-soft text-red-dark hover:bg-red-soft" disabled={pending} onClick={() => start(() => reviewYapePayment(p.id, false))}>
                Rechazar
              </button>
            </div>
          )}
        </div>
      ))}
      <Modal open={!!receipt} onClose={() => setReceipt(null)} title="Captura adjunta del estudiante">
        {receipt && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/api/recibo/${receipt.id}`} alt="Comprobante Yape" className="w-full rounded-xl border border-line" />
        )}
      </Modal>
    </div>
  );
}

// ───────── Auditoría ─────────

function AuditTab({ audit }: { audit: Audit[] }) {
  return (
    <div className="space-y-2">
      <h2 className="text-sm font-bold text-navy-900">Registro de auditoría ({audit.length} registros)</h2>
      {audit.map((a) => (
        <div key={a.id} className="rounded-xl border border-audit-line bg-audit-bg p-3">
          <div className="flex items-start justify-between gap-2">
            <span className="pill bg-audit-line text-audit-text">{AUDIT_ACTION[a.actionType]}</span>
            <span className="text-[11px] text-slate-500">{a.timestampText}</span>
          </div>
          <p className="mt-1.5 text-sm font-semibold text-navy-900">{a.targetTitle}</p>
          <p className="text-xs text-slate-600">{a.details}</p>
          <p className="mt-1 text-[11px] text-audit-text">Responsable: {a.actorEmail}</p>
        </div>
      ))}
    </div>
  );
}

// ───────── Cuenta ─────────

function AccountTab({ username, usingDefault }: { username: string; usingDefault: boolean }) {
  const [state, action] = useActionState(changeAdminPassword, null);
  const [next, setNext] = useState("");
  const [show, setShow] = useState(false);
  const strength = passwordStrength(next);

  return (
    <section className="card p-4 sm:p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-denim-soft text-denim"><Icon name="key" className="size-5" /></span>
        <div>
          <h2 className="font-bold text-navy-900">Contraseña del acceso admin</h2>
          <p className="text-xs text-slate-500">
            Usuario: <b className="text-navy-800">{username}</b>
            {usingDefault ? " · usando la contraseña inicial" : ""}
          </p>
        </div>
      </div>

      {/* key limpia el formulario tras un cambio exitoso */}
      <form key={state?.ok ? state.at : "form"} action={action} className="mt-5 space-y-3">
        <div>
          <label className="label" htmlFor="current">Contraseña actual</label>
          <input id="current" name="current" type={show ? "text" : "password"} required autoComplete="current-password" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="next">Nueva contraseña</label>
          <input id="next" name="next" type={show ? "text" : "password"} required minLength={8} autoComplete="new-password" className="input" onChange={(e) => setNext(e.target.value)} />
          <div className="mt-2 flex gap-1" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < strength.score ? strength.color : "bg-surface-alt"}`} />
            ))}
          </div>
          <p className="mt-1 text-[11px] text-slate-500">{next ? strength.label : "Mínimo 8 caracteres. Mezcla letras, números y símbolos."}</p>
        </div>
        <div>
          <label className="label" htmlFor="confirm">Confirmar nueva contraseña</label>
          <input id="confirm" name="confirm" type={show ? "text" : "password"} required autoComplete="new-password" className="input" />
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="size-4 accent-denim" /> Mostrar contraseñas
        </label>

        {state?.error && <p key={state.at} className="animate-shake rounded-[10px] bg-red-soft px-3 py-2 text-sm text-red-dark">{state.error}</p>}
        {state?.ok && <p className="animate-fade-up rounded-[10px] bg-green-soft px-3 py-2 text-sm text-green-dark">{state.ok}</p>}

        <SubmitPassword />
      </form>
    </section>
  );
}

function SubmitPassword() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full py-3">
      <Icon name="check" className="size-4" /> {pending ? "Guardando…" : "Actualizar contraseña"}
    </button>
  );
}

function passwordStrength(p: string) {
  let score = 0;
  if (p.length >= 8) score++;
  if (p.length >= 12) score++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) score++;
  if (/d/.test(p) && /[^A-Za-z0-9]/.test(p)) score++;
  if (p.length < 8) score = Math.min(score, 1);
  const levels = [
    { label: "Muy débil", color: "bg-red" },
    { label: "Débil", color: "bg-red" },
    { label: "Aceptable", color: "bg-amber" },
    { label: "Buena", color: "bg-green" },
    { label: "Fuerte", color: "bg-green" },
  ];
  return { score: Math.max(score, p ? 1 : 0), ...levels[score] };
}

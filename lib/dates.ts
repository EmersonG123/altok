// Port de com.example.util.DateUtils. Todas las fechas se muestran en hora de Perú.
export const TZ = "America/Lima";

export type Urgency = "URGENT" | "UPCOMING" | "SCHEDULED" | "ARCHIVED";

export const URGENCY: Record<Urgency, { label: string; badge: string; order: number }> = {
  URGENT: { label: "Urgente", badge: "URGENTE (<24h)", order: 0 },
  UPCOMING: { label: "Próximo", badge: "PRÓXIMO (1-3d)", order: 1 },
  SCHEDULED: { label: "Programado", badge: "PROGRAMADO (4d+)", order: 2 },
  ARCHIVED: { label: "Archivado", badge: "ARCHIVADO", order: 3 },
};

const HOUR = 3_600_000;

export function computeUrgency(due: Date | number, now = Date.now()): Urgency {
  const diff = +due - now;
  if (diff < 0) return "ARCHIVED";
  const hours = diff / HOUR;
  if (hours < 24) return "URGENT";
  return hours < 96 ? "UPCOMING" : "SCHEDULED";
}

export function formatRemaining(due: Date | number, now = Date.now()): string {
  const diff = +due - now;
  if (diff < 0) return "Finalizado";
  const totalMinutes = Math.floor(diff / 60_000);
  const totalHours = Math.floor(totalMinutes / 60);
  if (totalMinutes < 60) return `En ${totalMinutes} min`;
  if (totalHours < 24) return `En ${totalHours} h`;
  if (totalHours >= 96) return `En ${Math.floor((totalHours + 12) / 24)} días`;
  const days = Math.floor(totalHours / 24);
  const rem = totalHours % 24;
  return rem > 0 ? `En ${days}d ${rem}h` : `En ${days} día(s)`;
}

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const clean = (s: string) => s.replace(/\./g, "").replace(/ /g, " ");

function parts(d: Date | number) {
  const f = new Intl.DateTimeFormat("es-PE", {
    timeZone: TZ,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(d));
  const get = (t: string) => f.find((p) => p.type === t)?.value ?? "";
  return { day: get("day"), month: cap(clean(get("month"))), year: get("year"), hour: get("hour"), minute: get("minute") };
}

/** "15 Nov" */
export function formatShortDayMonth(d: Date | number) {
  const p = parts(d);
  return `${p.day} ${p.month}`;
}

/** "15 Nov · 10:00 a. m." */
export function formatDateTime(d: Date | number) {
  const time = new Intl.DateTimeFormat("es-PE", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: true })
    .format(new Date(d))
    .replace(/ /g, " ");
  return `${formatShortDayMonth(d)} · ${time}`;
}

/** "15 Nov 2026 · 14:22" */
export function formatFullTimestamp(d: Date | number) {
  const p = parts(d);
  return `${p.day} ${p.month} ${p.year} · ${p.hour}:${p.minute}`;
}

/** "Hace 10 min" / "Hace 2 h" / fecha corta */
export function timeAgo(d: Date | number, now = Date.now()) {
  const min = Math.floor((now - +d) / 60_000);
  if (min < 1) return "Ahora";
  if (min < 60) return `Hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Hace ${h} h`;
  return formatShortDayMonth(d);
}

/** Clave yyyy-mm-dd en hora de Perú (para el calendario). */
export function dayKey(d: Date | number) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    new Date(d),
  );
}

/** Convierte "2026-12-05" + "14:30" (hora Perú, UTC-5 fijo) a Date. */
export function limaToDate(date: string, time: string) {
  return new Date(`${date}T${time}:00-05:00`);
}

/** Date → { date: "yyyy-mm-dd", time: "HH:mm" } en hora de Perú. */
export function dateToLima(d: Date | number) {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date(d));
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return { date: `${g("year")}-${g("month")}-${g("day")}`, time: `${g("hour") === "24" ? "00" : g("hour")}:${g("minute")}` };
}

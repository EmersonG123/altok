"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type {
  AuditActionType,
  Especialidad,
  EvaluationType,
  ResourceCategory,
  ResourceFormat,
  Seccion,
} from "@prisma/client";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { requireAdmin, requireUser } from "@/lib/session";
import { checkAdminPassword, getAdminAccount, hashPassword } from "@/lib/admin-auth";
import { ESCUELA, EVALUATION_TYPE, RESOURCE_CATEGORY, RESOURCE_FORMAT, SECCION, YAPE, coursesFor } from "@/lib/constants";
import { formatShortDayMonth, limaToDate } from "@/lib/dates";

type Result = { ok?: string; error?: string };

const refresh = () => revalidatePath("/", "layout");

async function audit(actorEmail: string, actionType: AuditActionType, targetTitle: string, details: string) {
  await db.auditLog.create({ data: { actorEmail, actionType, targetTitle, details } });
}

// ───────── Sesión ─────────

export async function loginWithGoogle() {
  await signIn("google", { redirectTo: "/onboarding" });
}

export type AdminLoginState = { error: string; at: number } | null;

export async function loginAsAdmin(_prev: AdminLoginState, form: FormData): Promise<AdminLoginState> {
  try {
    await signIn("admin", {
      username: form.get("username"),
      password: form.get("password"),
      redirectTo: "/admin",
    });
  } catch (e) {
    if (e instanceof AuthError) return { error: "Usuario o contraseña incorrectos.", at: Date.now() };
    throw e; // el redirect de éxito se propaga como excepción
  }
  return null;
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}

// ───────── Perfil (Onboarding) ─────────

export async function completeOnboarding(input: {
  seccion: Seccion;
  especialidad: Especialidad;
  courses: string[];
}) {
  const user = await requireUser({ onboarded: false });
  const courses = input.courses.length ? input.courses : coursesFor(input.especialidad);
  await db.user.update({
    where: { id: user.id },
    data: {
      seccion: input.seccion,
      especialidad: input.especialidad,
      enrolledCourses: courses,
      acceptedLey29733: true,
      onboarded: true,
    },
  });
  refresh();
  redirect("/pendientes");
}

// ───────── Alumno ─────────

export async function toggleTaskCompletion(taskId: string) {
  const user = await requireUser();
  const key = { userId_taskId: { userId: user.id, taskId } };
  const existing = await db.taskCompletion.findUnique({ where: key });
  if (existing) await db.taskCompletion.delete({ where: key });
  else await db.taskCompletion.create({ data: { userId: user.id, taskId } });
  refresh();
}

export async function submitErrorReport(taskId: string, reason: string, suggestion: string) {
  const user = await requireUser();
  const task = await db.task.findUniqueOrThrow({ where: { id: taskId } });
  await db.errorReport.create({
    data: {
      taskId,
      taskCourse: `${task.courseName} (${ESCUELA[task.escuela].shortName} - ${SECCION[task.seccion]})`,
      studentEmail: user.email,
      reason,
      suggestedCorrection: suggestion.trim() || "Sin detalle adicional",
    },
  });
  await db.notification.create({
    data: {
      userId: user.id,
      title: "Reporte enviado",
      message: `Tu alerta sobre ${task.courseName} fue enviada al administrador para revisión.`,
    },
  });
  refresh();
  return "Reporte enviado al administrador. Gracias por ayudar a mantener la información correcta.";
}

export async function markNotificationsRead() {
  const user = await requireUser({ onboarded: false });
  await db.user.update({ where: { id: user.id }, data: { notificationsReadAt: new Date() } });
  refresh();
}

export async function submitYapePayment(formData: FormData) {
  const user = await requireUser();
  const code = String(formData.get("operationCode") ?? "").trim();
  if (!/^\d{6,8}$/.test(code)) return { error: "El código de operación debe tener entre 6 y 8 dígitos." };

  const file = formData.get("receipt");
  let receipt: { receipt: Uint8Array<ArrayBuffer>; receiptMime: string; receiptName: string } | null = null;
  if (file instanceof File && file.size > 0) {
    if (!file.type.startsWith("image/")) return { error: "La captura debe ser una imagen." };
    if (file.size > 3 * 1024 * 1024) return { error: "La captura no debe superar 3 MB." };
    receipt = {
      receipt: new Uint8Array(await file.arrayBuffer()),
      receiptMime: file.type,
      receiptName: file.name || "comprobante_yape.jpg",
    };
  }
  if (!receipt) return { error: "Adjunta la captura de tu pago Yape." };

  await db.yapePayment.create({ data: { userId: user.id, operationCode: code, ...receipt } });
  await db.notification.create({
    data: {
      userId: user.id,
      title: "Comprobante Yape recibido",
      message: `Tu pago de ${YAPE.monto} (Op. ${code}) está en verificación. Plazo máximo: 24 horas.`,
    },
  });
  refresh();
  return { ok: true };
}

// ───────── Administrador ─────────

export async function saveTask(input: {
  id?: string;
  courseName: string;
  seccion: Seccion;
  evaluationType: EvaluationType;
  date: string;
  time: string;
  classroom: string;
  description: string;
  notifyAll: boolean;
}): Promise<Result> {
  const admin = await requireAdmin();
  const dueAt = limaToDate(input.date, input.time);
  if (isNaN(+dueAt)) return { error: "Fecha u hora inválida." };
  const data = {
    courseName: input.courseName.trim(),
    seccion: input.seccion,
    evaluationType: input.evaluationType,
    dueAt,
    classroom: input.classroom.trim() || "Por confirmar",
    description: input.description.trim() || "Revisar sílabo del curso.",
  };

  if (!input.id) {
    const task = await db.task.create({ data });
    await audit(
      admin.email,
      "TASK_CREATED",
      `${task.courseName} - ${EVALUATION_TYPE[task.evaluationType]}`,
      `${ESCUELA[task.escuela].shortName} (${SECCION[task.seccion]}) · ${formatShortDayMonth(dueAt)} · ${task.classroom}`,
    );
    if (input.notifyAll) {
      await db.notification.create({
        data: {
          title: `Nuevo pendiente: ${task.courseName}`,
          message: `${EVALUATION_TYPE[task.evaluationType]} programado para el ${formatShortDayMonth(dueAt)} en ${task.classroom}.`,
          isCritical: false,
        },
      });
    }
    refresh();
    return { ok: "Pendiente publicado correctamente." };
  }

  const existing = await db.task.findUniqueOrThrow({ where: { id: input.id } });
  const oldDate = formatShortDayMonth(existing.dueAt);
  const newDate = formatShortDayMonth(dueAt);
  let badge: string;
  if (oldDate !== newDate) badge = `Actualizado: antes ${oldDate}, ahora ${newDate}`;
  else if (existing.classroom !== data.classroom) badge = `Actualizado: antes ${existing.classroom}, ahora ${data.classroom}`;
  else badge = `Actualizado: indicaciones editadas (${formatShortDayMonth(Date.now())})`;

  await db.task.update({
    where: { id: input.id },
    data: { ...data, auditChangeLabel: badge, isCriticalUpdateNotified: input.notifyAll },
  });
  await audit(admin.email, "TASK_EDITED", `${data.courseName} (${SECCION[data.seccion]})`, badge);
  if (input.notifyAll) {
    await db.notification.create({
      data: { title: `Cambio crítico: ${data.courseName}`, message: badge, isCritical: true },
    });
  }
  refresh();
  return { ok: "Pendiente actualizado y registrado en auditoría." };
}

export async function resolveErrorReport(id: string) {
  const admin = await requireAdmin();
  const report = await db.errorReport.update({ where: { id }, data: { isResolved: true } });
  await audit(admin.email, "REPORT_RESOLVED", report.taskCourse, `Reporte marcado como revisado (${report.reason})`);
  refresh();
}

export async function addResource(input: {
  title: string;
  courseName: string;
  unitLabel: string;
  category: ResourceCategory;
  format: ResourceFormat;
  url: string;
  duration: string;
  summary: string;
}): Promise<Result> {
  const admin = await requireAdmin();
  const title = input.title.trim();
  if (!title) return { error: "Ingresa el título del material." };
  const isVideo = input.format === "VIDEO";
  const url = input.url.trim();
  if (!url) return { error: isVideo ? "Pega el enlace del video." : "Pega el enlace del PDF." };
  const unit = input.unitLabel.trim() || "Unidad I";
  const duration = input.duration.trim() || "15:00";
  const fileName = decodeURIComponent(url.split("/").pop()?.split("?")[0] || (isVideo ? "clase_unsch.mp4" : "documento_unsch.pdf"));
  const category = RESOURCE_CATEGORY[input.category];

  const page1 =
    input.summary.trim() ||
    (isVideo
      ? `VIDEO EXPLICATIVO — AltoK - UNSCH\nCurso: ${input.courseName} (${unit})\nCategoría: ${category} · Duración: ${duration}\nFuente: ${fileName}\n\n• Repaso guiado paso a paso para estudiantes de Educación Secundaria (Serie 100).`
      : `DOCUMENTO PDF CARGADO POR ADMINISTRACIÓN — AltoK - UNSCH\nCurso: ${input.courseName} (${unit})\nCategoría: ${category}\nArchivo fuente: ${fileName}\n\n• Contenido estructurado y revisado para la Serie 100 de Educación Secundaria.`);

  await db.resource.create({
    data: {
      title,
      courseName: input.courseName,
      unitLabel: unit,
      category: input.category,
      format: input.format,
      authorLabel: isVideo ? `Subido por Admin · Video (${duration})` : `Subido por Admin · PDF (${fileName})`,
      pagesCount: isVideo ? 2 : 3,
      page1Content: page1,
      lockedPages: isVideo
        ? [`GUÍA DE TEMAS DEL VIDEO (${duration})\n00:00 - Introducción y objetivos\n• Desarrollo de los temas clave del curso.\n• Ejercicios resueltos y recomendaciones para el examen.`]
        : [
            `PÁGINA 2 (PDF INTEGRADO: ${fileName})\nDesarrollo completo de los contenidos de ${unit}.`,
            `PÁGINA 3\nEjercicios, preguntas frecuentes y claves de respuesta.`,
          ],
      fileName,
      url,
      videoDuration: isVideo ? duration : null,
    },
  });
  await audit(
    admin.email,
    "RESOURCE_UPLOADED",
    `${title} (${input.courseName})`,
    `${RESOURCE_FORMAT[input.format]} · ${category} · ${unit} · Fuente: ${fileName}`,
  );
  await db.notification.create({
    data: {
      title: `Nuevo ${isVideo ? "video" : "recurso PDF"} disponible`,
      message: `${title} ya está en Recursos (${input.courseName}).`,
    },
  });
  refresh();
  return { ok: `${isVideo ? "Video" : "Recurso PDF"} publicado en el catálogo.` };
}

export async function reviewYapePayment(id: string, approve: boolean) {
  const admin = await requireAdmin();
  const payment = await db.yapePayment.update({
    where: { id },
    data: { status: approve ? "APPROVED" : "REJECTED" },
    include: { user: true },
  });
  const target = `${payment.user.email} (Op. ${payment.operationCode})`;
  if (approve) {
    const base = payment.user.subscriptionUntil && payment.user.subscriptionUntil > new Date() ? payment.user.subscriptionUntil : new Date();
    await db.user.update({
      where: { id: payment.userId },
      data: { subscriptionUntil: new Date(base.getTime() + YAPE.dias * 86_400_000) },
    });
    await audit(admin.email, "PAYMENT_APPROVED", target, `Suscripción mensual ${YAPE.monto} activada por ${YAPE.dias} días`);
    await db.notification.create({
      data: {
        userId: payment.userId,
        title: "Suscripción activada",
        message: `Tu pago Yape fue aprobado. Tienes acceso completo a Recursos por ${YAPE.dias} días.`,
      },
    });
  } else {
    await audit(admin.email, "PAYMENT_REJECTED", target, "Comprobante inválido o número de operación no encontrado");
    await db.notification.create({
      data: {
        userId: payment.userId,
        title: "Pago Yape rechazado",
        message: "Comprobante inválido o número de operación no encontrado. Vuelve a enviarlo.",
        isCritical: true,
      },
    });
  }
  refresh();
}

// ───────── Cuenta admin ─────────

export type PasswordState = { ok?: string; error?: string; at: number } | null;

export async function changeAdminPassword(_prev: PasswordState, form: FormData): Promise<PasswordState> {
  const admin = await requireAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  const at = Date.now();

  const account = await getAdminAccount();
  if (!account) return { error: "No hay cuenta admin: define ADMIN_EMAILS en el servidor.", at };
  if (!(await checkAdminPassword(current, account.passwordHash))) return { error: "La contraseña actual no es correcta.", at };
  if (next.length < 8) return { error: "La nueva contraseña debe tener al menos 8 caracteres.", at };
  if (next !== confirm) return { error: "La confirmación no coincide con la nueva contraseña.", at };
  if (next === current) return { error: "La nueva contraseña debe ser distinta de la actual.", at };

  await db.user.update({ where: { id: account.id }, data: { passwordHash: await hashPassword(next) } });
  await audit(admin.email, "PASSWORD_CHANGED", account.email, "Contraseña del acceso admin actualizada");
  revalidatePath("/admin");
  return { ok: "Contraseña actualizada. Úsala en tu próximo ingreso.", at };
}

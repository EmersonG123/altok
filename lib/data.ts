import "server-only";
import { db } from "@/lib/db";
import type { CurrentUser } from "@/lib/session";
import { EVALUATION_TYPE } from "@/lib/constants";
import { computeUrgency } from "@/lib/dates";

/** Pendientes del alumno: su escuela + sección + cursos matriculados (igual que el ViewModel original). */
export async function getStudentTasks(user: CurrentUser) {
  const tasks = await db.task.findMany({
    where: {
      escuela: user.escuela,
      seccion: user.seccion,
      ...(user.enrolledCourses.length ? { courseName: { in: user.enrolledCourses } } : {}),
    },
    include: { completions: { where: { userId: user.id }, select: { userId: true } } },
    orderBy: { dueAt: "asc" },
  });
  return tasks.map(({ completions, ...t }) => ({ ...t, isCompleted: completions.length > 0 }));
}

export type StudentTask = Awaited<ReturnType<typeof getStudentTasks>>[number];

/** "Alertas automáticas de <24h": se generan a partir de los pendientes urgentes. */
export function urgentAlerts(tasks: StudentTask[], readAt: Date) {
  const now = Date.now();
  return tasks
    .filter((t) => !t.isCompleted && computeUrgency(t.dueAt, now) === "URGENT")
    .map((t) => {
      const firedAt = new Date(Math.max(+t.publishedAt, +t.dueAt - 24 * 3_600_000));
      return {
        id: "alert_" + t.id,
        title: `Alerta <24h: ${t.courseName}`,
        message: `Tu ${EVALUATION_TYPE[t.evaluationType]} vence en menos de 24 horas en ${t.classroom}.`,
        isCritical: true,
        createdAt: firedAt,
        isRead: firedAt <= readAt,
      };
    });
}

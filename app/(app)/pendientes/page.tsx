import { requireUser } from "@/lib/session";
import { getStudentTasks } from "@/lib/data";
import { Dashboard } from "@/components/dashboard";

export default async function PendientesPage() {
  const user = await requireUser();
  const tasks = await getStudentTasks(user);
  return (
    <Dashboard
      now={Date.now()}
      courses={user.enrolledCourses}
      tasks={tasks.map((t) => ({
        id: t.id,
        courseName: t.courseName,
        evaluationType: t.evaluationType,
        due: t.dueAt.getTime(),
        classroom: t.classroom,
        description: t.description,
        published: t.publishedAt.getTime(),
        auditChangeLabel: t.auditChangeLabel,
        isCompleted: t.isCompleted,
      }))}
    />
  );
}

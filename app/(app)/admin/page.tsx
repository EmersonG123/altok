import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { AdminPanel } from "@/components/admin";
import { formatFullTimestamp } from "@/lib/dates";
import { adminUsername, getAdminAccount } from "@/lib/admin-auth";

export default async function AdminPage() {
  await requireAdmin();
  const [tasks, reports, resources, payments, audit, adminAccount] = await Promise.all([
    db.task.findMany({ orderBy: { dueAt: "asc" } }),
    db.errorReport.findMany({ orderBy: [{ isResolved: "asc" }, { createdAt: "desc" }] }),
    db.resource.findMany({ orderBy: { createdAt: "desc" } }),
    db.yapePayment.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        operationCode: true,
        amountText: true,
        receiptName: true,
        status: true,
        createdAt: true,
        receiptMime: true,
        user: { select: { email: true, name: true } },
      },
    }),
    db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 200 }),
    getAdminAccount(),
  ]);

  return (
    <AdminPanel
      now={Date.now()}
      adminUsername={adminUsername()}
      usingDefaultPassword={!adminAccount?.passwordHash}
      tasks={tasks.map((t) => ({ ...t, due: t.dueAt.getTime(), dueAt: undefined, publishedAt: undefined }))}
      reports={reports.map((r) => ({ ...r, createdAtText: formatFullTimestamp(r.createdAt), createdAt: undefined }))}
      resources={resources.map((r) => ({
        id: r.id,
        title: r.title,
        courseName: r.courseName,
        unitLabel: r.unitLabel,
        category: r.category,
        format: r.format,
        authorLabel: r.authorLabel,
      }))}
      payments={payments.map((p) => ({
        id: p.id,
        operationCode: p.operationCode,
        amountText: p.amountText,
        receiptName: p.receiptName,
        hasReceipt: !!p.receiptMime,
        status: p.status,
        submittedAt: formatFullTimestamp(p.createdAt),
        studentEmail: p.user.email,
        studentName: p.user.name ?? p.user.email,
      }))}
      audit={audit.map((a) => ({ ...a, timestampText: formatFullTimestamp(a.createdAt), createdAt: undefined }))}
    />
  );
}

import { db } from "@/lib/db";
import { getSubscription, requireUser } from "@/lib/session";
import { Resources } from "@/components/resources";

export default async function RecursosPage() {
  const user = await requireUser();
  const [subscription, resources] = await Promise.all([
    getSubscription(user),
    db.resource.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  const unlocked = subscription.kind === "active";

  return (
    <Resources
      email={user.email}
      subscription={subscription}
      resources={resources.map((r) => ({
        id: r.id,
        title: r.title,
        courseName: r.courseName,
        unitLabel: r.unitLabel,
        category: r.category,
        format: r.format,
        authorLabel: r.authorLabel,
        pagesCount: r.pagesCount,
        page1Content: r.page1Content,
        // El contenido completo solo viaja al navegador con suscripción activa.
        lockedPages: unlocked ? r.lockedPages : [],
        url: unlocked ? r.url : null,
        fileName: r.fileName,
        videoDuration: r.videoDuration,
      }))}
    />
  );
}

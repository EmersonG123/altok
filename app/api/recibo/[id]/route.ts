import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

// Captura de pago Yape: visible solo para administradores o para el propio alumno.
export async function GET(_req: Request, ctx: RouteContext<"/api/recibo/[id]">) {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return new Response("No autorizado", { status: 401 });
  const p = await db.yapePayment.findUnique({ where: { id }, select: { userId: true, receipt: true, receiptMime: true } });
  if (!p?.receipt || (!user.isAdmin && p.userId !== user.id)) return new Response("No encontrado", { status: 404 });
  return new Response(new Uint8Array(p.receipt), {
    headers: { "Content-Type": p.receiptMime ?? "image/jpeg", "Cache-Control": "private, max-age=3600" },
  });
}

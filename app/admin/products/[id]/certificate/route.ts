import { api } from "@/lib/api";
import { requireAdmin } from "@/lib/session";
import type { SignedLink } from "@/lib/types";

/** Sends the admin to a short-lived signed link to the certificate. */
export async function GET(_: Request, { params }: RouteContext<"/admin/products/[id]/certificate">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  try {
    const link = await api<SignedLink>(`/admin/products/${id}/certificate`);
    return Response.redirect(link.url, 302);
  } catch {
    return new Response("No certificate on file.", { status: 404 });
  }
}

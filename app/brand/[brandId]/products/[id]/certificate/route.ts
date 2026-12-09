import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import type { SignedLink } from "@/lib/types";

/** Sends a team member to a short-lived signed link to the certificate. */
export async function GET(_: Request, { params }: RouteContext<"/brand/[brandId]/products/[id]/certificate">) {
  await requireSession();
  const { brandId, id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(brandId) || !/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  try {
    const link = await api<SignedLink>(`/brand/${brandId}/products/${id}/certificate`);
    return Response.redirect(link.url, 302);
  } catch {
    return new Response("No certificate on file.", { status: 404 });
  }
}

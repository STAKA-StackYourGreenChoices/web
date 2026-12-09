import { apiRaw } from "@/lib/api";
import { requireSession } from "@/lib/session";

/** Streams the receipt through with the member's token; the API checks the brand. */
export async function GET(_: Request, { params }: RouteContext<"/brand/[brandId]/claims/[id]/receipt">) {
  await requireSession();
  const { brandId, id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(brandId) || !/^[0-9a-f-]{36}$/i.test(id)) {
    return new Response("Not found", { status: 404 });
  }
  const upstream = await apiRaw(`/brand/${brandId}/claims/${id}/receipt`);
  if (!upstream.ok) return new Response("The receipt isn't available.", { status: upstream.status });
  const headers = new Headers();
  for (const name of ["content-type", "content-length", "content-security-policy", "x-content-type-options"]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("cache-control", "private, no-store");
  headers.set("content-disposition", "inline");
  return new Response(upstream.body, { headers });
}

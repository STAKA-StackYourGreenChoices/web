import { apiRaw } from "@/lib/api";
import { requireSession } from "@/lib/session";

/** Streams the brand's CSV template through with the member's token. */
export async function GET(_: Request, { params }: RouteContext<"/brand/[brandId]/import/template">) {
  await requireSession();
  const { brandId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(brandId)) return new Response("Not found", { status: 404 });
  const upstream = await apiRaw(`/brand/${brandId}/products/import/template`);
  if (!upstream.ok) {
    return new Response("The template isn't available right now. Try again in a moment.", { status: upstream.status });
  }
  return new Response(upstream.body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="staka-products-template.csv"',
    },
  });
}

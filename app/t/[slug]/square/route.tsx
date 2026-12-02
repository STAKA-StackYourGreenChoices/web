import { loadPublicTag, renderTagImage } from "@/lib/tag-image";

/** A 1080×1080 image of the tag for feeds. Path kept stable: the app downloads it. */
export async function GET(_: Request, { params }: RouteContext<"/t/[slug]/square">) {
  const { slug } = await params;
  const tag = await loadPublicTag(slug);
  if (!tag) return new Response("This tag isn't shared any more.", { status: 404 });
  const image = await renderTagImage(tag, "square");
  const headers = new Headers(image.headers);
  headers.set("content-disposition", `attachment; filename="staka-${slug}-square.png"`);
  return new Response(image.body, { headers });
}

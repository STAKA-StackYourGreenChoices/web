import { loadPublicWardrobe } from "@/lib/wardrobe";
import { renderWardrobeImage } from "@/lib/wardrobe-image";

/** The wardrobe as a 1080×1080 square image. Path kept stable: the app downloads it. */
export async function GET(_: Request, { params }: RouteContext<"/w/[slug]/square">) {
  const { slug } = await params;
  const wardrobe = await loadPublicWardrobe(slug);
  if (!wardrobe) return new Response("This wardrobe isn't shared any more.", { status: 404 });
  const image = await renderWardrobeImage(wardrobe, "square");
  const headers = new Headers(image.headers);
  headers.set("content-disposition", `attachment; filename="staka-wardrobe-${slug}-square.png"`);
  return new Response(image.body, { headers });
}

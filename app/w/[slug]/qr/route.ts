import { publicOrigin } from "@/lib/public-origin";
import { qrResponse } from "@/lib/qr";
import { loadPublicWardrobe } from "@/lib/wardrobe";

/** QR code of the wardrobe's public link (with ?ch=qr). */
export async function GET(request: Request, { params }: RouteContext<"/w/[slug]/qr">) {
  const { slug } = await params;
  if (!(await loadPublicWardrobe(slug))) return new Response("This wardrobe isn't shared any more.", { status: 404 });
  const response = await qrResponse(`${await publicOrigin()}/w/${slug}`, `staka-wardrobe-${slug}-qr.png`);
  if (new URL(request.url).searchParams.get("download") === "1") {
    response.headers.set("content-disposition", `attachment; filename="staka-wardrobe-${slug}-qr.png"`);
  }
  return response;
}

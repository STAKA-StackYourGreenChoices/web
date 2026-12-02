import { publicOrigin } from "@/lib/public-origin";
import { qrResponse } from "@/lib/qr";
import { loadPublicTag } from "@/lib/tag-image";

/** QR code of the tag's public link (with ?ch=qr). */
export async function GET(request: Request, { params }: RouteContext<"/t/[slug]/qr">) {
  const { slug } = await params;
  if (!(await loadPublicTag(slug))) return new Response("This tag isn't shared any more.", { status: 404 });
  const response = await qrResponse(`${await publicOrigin()}/t/${slug}`, `staka-${slug}-qr.png`);
  if (new URL(request.url).searchParams.get("download") === "1") {
    response.headers.set("content-disposition", `attachment; filename="staka-${slug}-qr.png"`);
  }
  return response;
}

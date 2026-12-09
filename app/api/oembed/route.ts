import { publicOrigin } from "@/lib/public-origin";
import { embedCode } from "@/lib/share";
import { loadPublicTag } from "@/lib/tag-image";
import { loadPublicWardrobe } from "@/lib/wardrobe";

/**
 * oEmbed (https://oembed.com) for shared tags and wardrobes, so sites that
 * support it turn a pasted STAKA link into the embedded tag.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  if ((params.get("format") ?? "json") !== "json") {
    return new Response("Only JSON is supported", { status: 501 });
  }
  const origin = await publicOrigin();
  let target: URL;
  try {
    target = new URL(params.get("url") ?? "");
  } catch {
    return new Response("Pass the shared link as ?url=", { status: 400 });
  }
  const match = /^\/(t|w)\/([A-Za-z0-9]{6,32})\/?$/.exec(target.pathname);
  if (target.origin !== origin || !match) {
    return new Response("Not a STAKA share link", { status: 404 });
  }
  const [, kind, slug] = match as unknown as [string, "t" | "w", string];
  const tag = kind === "t" ? await loadPublicTag(slug) : null;
  const wardrobe = kind === "w" ? await loadPublicWardrobe(slug) : null;
  if (!tag && !wardrobe) return new Response("Not shared any more", { status: 404 });

  const title = tag ? `${tag.ownerFirstName}'s ${tag.product.name}` : `${wardrobe!.ownerFirstName}'s wardrobe`;
  const height = kind === "t" ? 560 : 640;
  return Response.json(
    {
      version: "1.0",
      type: "rich",
      provider_name: "STAKA",
      provider_url: origin,
      title,
      width: 360,
      height,
      html: embedCode(origin, kind, slug, title),
      thumbnail_url: `${origin}/${kind}/${slug}/opengraph-image`,
      thumbnail_width: 1200,
      thumbnail_height: 630,
      cache_age: 300,
    },
    { headers: { "access-control-allow-origin": "*", "cache-control": "public, max-age=300" } },
  );
}

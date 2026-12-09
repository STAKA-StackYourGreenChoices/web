import { WIDE } from "@/lib/tag-image";
import { loadPublicWardrobe } from "@/lib/wardrobe";
import { renderWardrobeImage } from "@/lib/wardrobe-image";

export const alt = "A STAKA wardrobe of verified pieces";
export const size = WIDE;
export const contentType = "image/png";

/** The preview chat apps and social sites show when the link is pasted. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return renderWardrobeImage(await loadPublicWardrobe(slug));
}

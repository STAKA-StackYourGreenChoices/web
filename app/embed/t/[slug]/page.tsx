import type { Metadata } from "next";
import { HangTag } from "@/components/hang-tag";
import { loadPublicTag } from "@/lib/tag-image";

export const metadata: Metadata = { robots: { index: false } };

/** A shared tag sized for an iframe on someone else's site. */
export default async function EmbeddedTag({ params }: PageProps<"/embed/t/[slug]">) {
  const { slug } = await params;
  const tag = await loadPublicTag(slug);
  if (!tag) {
    return <p className="p-4 text-sm text-ink-muted">This tag isn&apos;t shared any more.</p>;
  }
  return (
    <main className="flex flex-col items-center gap-3 bg-paper p-4">
      <HangTag product={tag.product} ownerName={tag.ownerFirstName} ownerVerified size="sm" />
      <div className="flex gap-4 text-sm">
        <a href={`/t/${slug}?ch=embed`} target="_blank" rel="noopener" className="font-medium text-indigo underline underline-offset-4">
          See it on STAKA
        </a>
        {tag.brandUrl && (
          <a href={tag.brandUrl} target="_blank" rel="noopener nofollow" className="font-medium text-indigo underline underline-offset-4">
            Shop {tag.product.brand.name}
          </a>
        )}
      </div>
    </main>
  );
}

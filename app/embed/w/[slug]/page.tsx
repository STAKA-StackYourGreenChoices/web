import type { Metadata } from "next";
import { HangTag } from "@/components/hang-tag";
import { loadPublicWardrobe, pieces } from "@/lib/wardrobe";

export const metadata: Metadata = { robots: { index: false } };

/** A shared wardrobe sized for an iframe: the first six pieces. */
export default async function EmbeddedWardrobe({ params }: PageProps<"/embed/w/[slug]">) {
  const { slug } = await params;
  const wardrobe = await loadPublicWardrobe(slug);
  if (!wardrobe) {
    return <p className="p-4 text-sm text-ink-muted">This wardrobe isn&apos;t shared any more.</p>;
  }
  return (
    <main className="flex flex-col gap-3 bg-paper p-4">
      <p className="font-heading text-lg font-semibold">
        {wardrobe.ownerFirstName}&apos;s wardrobe{" "}
        <span className="font-sans text-sm font-normal text-ink-muted">{pieces(wardrobe.totals.pieces)}</span>
      </p>
      <ul className="grid grid-cols-2 justify-items-center gap-3">
        {wardrobe.pieces.slice(0, 6).map((piece) => (
          <li key={piece.product.id} className="origin-top scale-[0.62]">
            <HangTag product={piece.product} ownerName={wardrobe.ownerFirstName} ownerVerified size="sm" />
          </li>
        ))}
      </ul>
      <a href={`/w/${slug}?ch=embed`} target="_blank" rel="noopener" className="text-sm font-medium text-indigo underline underline-offset-4">
        See the whole wardrobe on STAKA
      </a>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { HangTag } from "@/components/hang-tag";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";
import { variantLabel } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { publicOrigin } from "@/lib/public-origin";
import { loadPublicWardrobe, pieces } from "@/lib/wardrobe";

export async function generateMetadata({ params }: PageProps<"/w/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const origin = await publicOrigin();
  const wardrobe = await loadPublicWardrobe(slug);
  if (!wardrobe) return { title: "Wardrobe not shared", robots: { index: false } };
  const title = `${wardrobe.ownerFirstName}'s wardrobe`;
  const description = `${pieces(wardrobe.totals.pieces)}, each proven owned, on STAKA.`;
  return {
    title,
    description,
    robots: { index: false },
    alternates: {
      types: {
        "application/json+oembed": `${origin}/api/oembed?url=${encodeURIComponent(`${origin}/w/${slug}`)}`,
      },
    },
    openGraph: { title, description, type: "website", siteName: "STAKA" },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** A shopper's whole wardrobe of verified pieces. No sign-in needed. */
export default async function SharedWardrobePage({ params }: PageProps<"/w/[slug]">) {
  const { slug } = await params;
  const wardrobe = await loadPublicWardrobe(slug);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="bg-forest text-paper [&_:focus-visible]:outline-paper">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5 sm:px-6">
          <Wordmark className="text-paper" />
          <Button asChild variant="ghost" size="sm" className="text-paper hover:bg-paper/10 hover:text-paper">
            <Link href="/register">Join STAKA</Link>
          </Button>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[1120px] flex-1 px-5 py-10 sm:px-6 sm:py-14">
        {!wardrobe ? (
          <section className="mx-auto flex max-w-[520px] flex-col items-start gap-4 sm:items-center sm:text-center">
            <h1 className="text-2xl font-semibold">This wardrobe isn&apos;t shared any more</h1>
            <p className="text-ink-muted">Its owner turned sharing off, or the link was copied wrong.</p>
            <Button asChild>
              <Link href="/">Go to STAKA</Link>
            </Button>
          </section>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <p className="flex items-center gap-2 font-medium text-forest">
                <BadgeCheck className="size-5 text-moss" aria-hidden />
                Every piece here is proven owned
              </p>
              <h1 className="text-3xl font-semibold sm:text-4xl">{wardrobe.ownerFirstName}&apos;s wardrobe</h1>
              <p className="text-ink-muted">Sharing since {formatDate(wardrobe.sharingSince)}.</p>
            </div>

            <dl className="mt-8 grid max-w-[560px] grid-cols-3 gap-px overflow-hidden rounded-xl border bg-line">
              {[
                ["Verified pieces", wardrobe.totals.pieces],
                ["Brands", wardrobe.totals.brands],
                ["Independently checked figures", wardrobe.totals.verifiedFigures],
              ].map(([label, value]) => (
                <div key={label} className="bg-card px-4 py-3">
                  <dt className="text-sm text-ink-muted">{label}</dt>
                  <dd className="font-heading text-2xl font-semibold tabular">{value}</dd>
                </div>
              ))}
            </dl>

            {wardrobe.pieces.length === 0 ? (
              <p className="mt-10 text-ink-muted">{wardrobe.ownerFirstName} hasn&apos;t put any pieces on show yet.</p>
            ) : (
              <ul className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(232px,1fr))] justify-items-center gap-x-6 gap-y-10">
                {wardrobe.pieces.map((piece) => {
                  const tag = (
                    <HangTag product={piece.product} ownerName={wardrobe.ownerFirstName} ownerVerified size="sm" />
                  );
                  const label = variantLabel(piece.variant);
                  return (
                    <li key={`${piece.product.id}`} className="flex flex-col items-center gap-2 text-center">
                      {piece.tagSlug ? (
                        <Link
                          href={`/t/${piece.tagSlug}`}
                          aria-label={`${piece.product.name} by ${piece.product.brand.name}, open tag`}
                          className="block rounded-lg transition-transform motion-safe:hover:-rotate-1"
                        >
                          {tag}
                        </Link>
                      ) : (
                        tag
                      )}
                      {label && <p className="text-sm text-ink-muted">{label}</p>}
                      {piece.brandUrl && (
                        <a
                          href={piece.brandUrl}
                          target="_blank"
                          rel="noopener nofollow"
                          className="text-sm font-medium text-indigo underline decoration-indigo/40 underline-offset-4"
                        >
                          Shop {piece.product.brand.name}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <section className="mt-14 flex flex-col gap-3 border-t pt-6">
              <h2 className="text-lg font-semibold">Keep tags for your own clothes</h2>
              <p className="max-w-[60ch] text-ink-muted">
                Scan the barcode on a label to see a piece&apos;s footprint and build a wardrobe you can prove.
              </p>
              <Button asChild className="self-start">
                <Link href="/register">Create an account</Link>
              </Button>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

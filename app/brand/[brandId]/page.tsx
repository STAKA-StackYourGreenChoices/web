import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, CircleX, Inbox } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { activeBrand } from "@/lib/brand-access";
import { formatDate } from "@/lib/format";
import type { ClaimPage } from "@/lib/types";

export const metadata: Metadata = { title: "Brand portal" };

/** At a glance: what's waiting, what was decided lately, and the brand's standing. */
export default async function BrandOverviewPage({ params }: PageProps<"/brand/[brandId]">) {
  const { brandId } = await params;
  const { membership: brand } = await activeBrand(brandId);
  const [pending, approved, rejected] = await Promise.all(
    (["PENDING", "APPROVED", "REJECTED"] as const).map((status) =>
      api<ClaimPage>(`/brand/${brandId}/claims?status=${status}&limit=5`),
    ),
  );
  const recent = [...approved.items, ...rejected.items]
    .sort((a, b) => (b.reviewedAt ?? "").localeCompare(a.reviewedAt ?? ""))
    .slice(0, 5);

  return (
    <>
      <PageHeader
        title="Overview"
        description={`${brand.name} is live on STAKA. You have ${brand.role.toLowerCase()} access.`}
      />
      <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <section aria-labelledby="pending-title" className="flex flex-col gap-3 rounded-xl border bg-card p-6">
          <Inbox className="size-7 text-moss" strokeWidth={1.5} aria-hidden />
          <h2 id="pending-title" className="font-sans text-base font-semibold tracking-normal">Receipts to check</h2>
          <p className="font-heading text-4xl font-semibold tabular">{pending.total}</p>
          <p className="text-sm text-ink-muted">
            {pending.total === 0
              ? "All caught up."
              : `The oldest has waited since ${formatDate(pending.items[0]?.createdAt)}.`}
          </p>
          <Button asChild className="self-start">
            <Link href={`/brand/${brandId}/claims`}>Open the queue</Link>
          </Button>
        </section>
        <section aria-labelledby="recent-title" className="rounded-xl border bg-card p-6">
          <h2 id="recent-title" className="font-sans text-base font-semibold tracking-normal">Recent decisions</h2>
          {recent.length === 0 ? (
            <p className="mt-3 text-sm text-ink-muted">Decisions your team makes will show here.</p>
          ) : (
            <ul className="mt-3 divide-y text-sm">
              {recent.map((claim) => (
                <li key={claim.id}>
                  <Link href={`/brand/${brandId}/claims/${claim.id}`} className="flex items-center gap-2 py-2.5 hover:underline">
                    {claim.status === "APPROVED" ? (
                      <BadgeCheck className="size-4 text-moss" aria-label="Approved" />
                    ) : (
                      <CircleX className="size-4 text-rust" aria-label="Rejected" />
                    )}
                    <span className="flex-1 truncate">
                      {claim.product.name} for {claim.user.name}
                    </span>
                    <span className="text-ink-muted">{formatDate(claim.reviewedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Inbox } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { DisputePage, DisputeStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Disputes" };

const TABS: { status: DisputeStatus; label: string }[] = [
  { status: "OPEN", label: "Open" },
  { status: "OVERTURNED", label: "Overturned" },
  { status: "UPHELD", label: "Upheld" },
];

/** Shoppers asking STAKA to look again at a brand's rejection. */
export default async function DisputesPage({ searchParams }: PageProps<"/admin/disputes">) {
  const params = await searchParams;
  const status = TABS.find((tab) => tab.status === params.status)?.status ?? "OPEN";
  const result = await api<DisputePage>(`/admin/disputes?status=${status}&limit=50`);

  return (
    <>
      <PageHeader
        title="Disputes"
        description="A shopper thinks a brand rejected their receipt wrongly. Uphold the brand, or overturn it and verify the piece."
      />
      <nav aria-label="Dispute status" className="mt-8 flex gap-1 overflow-x-auto border-b">
        {TABS.map((tab) => (
          <Link
            key={tab.status}
            href={`/admin/disputes?status=${tab.status}`}
            aria-current={tab.status === status ? "page" : undefined}
            className={cn(
              "-mb-px inline-flex min-h-11 items-center border-b-2 px-4 text-sm font-medium whitespace-nowrap",
              tab.status === status ? "border-forest text-ink" : "border-transparent text-ink-muted hover:text-ink",
            )}
          >
            {tab.label}
            {tab.status === status && <span className="ml-2 rounded-full bg-wash px-2 py-0.5 text-xs tabular">{result.total}</span>}
          </Link>
        ))}
      </nav>
      {result.items.length === 0 ? (
        <section className="mt-8 flex flex-col items-start gap-3 rounded-xl border border-dashed border-line-strong bg-card px-6 py-10 sm:items-center sm:text-center">
          <Inbox className="size-9 text-moss" strokeWidth={1.5} aria-hidden />
          <h2 className="text-lg font-semibold">{status === "OPEN" ? "No open disputes" : "Nothing here yet"}</h2>
        </section>
      ) : (
        <ul className="mt-6 divide-y overflow-hidden rounded-xl border bg-card">
          {result.items.map((dispute) => (
            <li key={dispute.id}>
              <Link href={`/admin/disputes/${dispute.id}`} className="flex flex-col gap-1 px-5 py-4 hover:bg-wash/60">
                <span className="font-medium">
                  {dispute.claim.user.name}: {dispute.claim.product.name}
                  <span className="font-normal text-ink-muted"> ({dispute.claim.product.brandName})</span>
                </span>
                <span className="line-clamp-2 text-sm text-ink-muted">&ldquo;{dispute.message}&rdquo;</span>
                <span className="text-xs text-ink-muted">
                  {status === "OPEN" ? `Asked ${formatDate(dispute.createdAt)}` : `Resolved ${formatDate(dispute.resolvedAt)}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/* eslint-disable @next/next/no-img-element -- product images come from arbitrary brand hosts */
import Link from "next/link";
import { Copy, Inbox, MessageSquareWarning, Shirt } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { claimsApiPath, claimsPagePath, type ClaimScope } from "@/lib/claims-scope";
import { formatDate } from "@/lib/format";
import { scoreBand } from "@/lib/receipt-check";
import type { Claim, ClaimPage, ClaimStatus } from "@/lib/types";
import { imageSrc } from "@/lib/images";
import { cn } from "@/lib/utils";

const TABS: { status: ClaimStatus; label: string }[] = [
  { status: "PENDING", label: "To review" },
  { status: "APPROVED", label: "Approved" },
  { status: "REJECTED", label: "Rejected" },
];
const PAGE_SIZE = 20;

/**
 * A claim queue with status tabs and paging. STAKA admins see every claim
 * (read-only); a brand sees receipts for its own products.
 */
export async function ClaimsList({
  scope,
  params,
  title,
  description,
}: {
  scope: ClaimScope;
  params: Record<string, string | string[] | undefined>;
  title: string;
  description: string;
}) {
  const status = (TABS.find((tab) => tab.status === params.status)?.status ?? "PENDING") as ClaimStatus;
  const page = Math.max(1, Number(params.page) || 1);
  const sort = params.sort === "score" ? "score" : "date";
  const base = claimsPagePath(scope);
  const result = await api<ClaimPage>(
    `${claimsApiPath(scope)}?status=${status}&page=${page}&limit=${PAGE_SIZE}&sort=${sort}`,
  );
  const last = Math.min(page * PAGE_SIZE, result.total);
  const sortParam = sort === "score" ? "&sort=score" : "";
  const href = (target: number) => `${base}?status=${status}${sortParam}${target > 1 ? `&page=${target}` : ""}`;

  return (
    <>
      <PageHeader title={title} description={description} />

      <nav aria-label="Claim status" className="mt-8 flex gap-1 overflow-x-auto border-b">
        {TABS.map((tab) => {
          const active = tab.status === status;
          return (
            <Link
              key={tab.status}
              href={`${base}?status=${tab.status}${sortParam}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "-mb-px inline-flex min-h-11 items-center border-b-2 px-4 text-sm font-medium whitespace-nowrap",
                active ? "border-forest text-ink" : "border-transparent text-ink-muted hover:text-ink",
              )}
            >
              {tab.label}
              {active && <span className="ml-2 rounded-full bg-wash px-2 py-0.5 text-xs tabular">{result.total}</span>}
            </Link>
          );
        })}
      </nav>

      <p className="mt-4 flex gap-3 text-sm">
        <span className="text-ink-muted">Sort:</span>
        {(["date", "score"] as const).map((option) => (
          <Link
            key={option}
            href={`${base}?status=${status}${option === "score" ? "&sort=score" : ""}`}
            aria-current={sort === option ? "true" : undefined}
            className={cn("font-medium underline-offset-4", sort === option ? "text-ink underline" : "text-indigo hover:underline")}
          >
            {option === "date" ? "Oldest first" : "Best match first"}
          </Link>
        ))}
      </p>

      {result.total === 0 ? (
        <section className="mt-8 flex flex-col items-start gap-3 rounded-xl border border-dashed border-line-strong bg-card px-6 py-10 sm:items-center sm:text-center">
          <Inbox className="size-9 text-moss" strokeWidth={1.5} aria-hidden />
          <h2 className="text-lg font-semibold">
            {status === "PENDING" ? "Nothing to review" : `No ${status.toLowerCase()} claims yet`}
          </h2>
          <p className="max-w-[46ch] text-ink-muted">
            {status === "PENDING"
              ? "Receipts shoppers upload appear here, oldest first."
              : "Decisions will be listed here."}
          </p>
        </section>
      ) : (
        <>
          <ul className="mt-6 divide-y overflow-hidden rounded-xl border bg-card">
            {result.items.map((claim) => (
              <ClaimRow key={claim.id} claim={claim} href={`${base}/${claim.id}`} />
            ))}
          </ul>
          {result.total > PAGE_SIZE && (
            <nav aria-label="Pages" className="mt-5 flex items-center justify-between gap-3">
              {page > 1 ? (
                <Button asChild variant="outline"><Link href={href(page - 1)}>Previous</Link></Button>
              ) : <span />}
              <span className="text-sm text-ink-muted tabular">Page {page} of {Math.ceil(result.total / PAGE_SIZE)}</span>
              {last < result.total ? (
                <Button asChild variant="outline"><Link href={href(page + 1)}>Next</Link></Button>
              ) : <span />}
            </nav>
          )}
        </>
      )}
    </>
  );
}

function ClaimRow({ claim, href }: { claim: Claim; href: string }) {
  const size = [claim.product.size, claim.product.colour].filter(Boolean).join(", ");
  return (
    <li>
      <Link
        href={href}
        className="flex min-h-[72px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 hover:bg-wash/60 sm:flex-nowrap sm:px-5"
      >
        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-wash">
          {claim.product.imageUrl ? (
            <img src={imageSrc(claim.product.imageUrl)} alt="" loading="lazy" className="size-full object-cover" />
          ) : (
            <Shirt className="size-5 text-ink-muted" strokeWidth={1.5} aria-hidden />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">
            {claim.product.name}
            {size && <span className="font-normal text-ink-muted"> ({size})</span>}
          </p>
          <p className="truncate text-sm text-ink-muted">
            {claim.user.name}
            {claim.user.email && ` (${claim.user.email})`}
            {claim.user.email && ` · ${claim.product.brandName}`}
          </p>
          {claim.dispute && (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-ochre/15 px-2 py-0.5 text-xs font-medium text-ink">
              <MessageSquareWarning className="size-3.5" aria-hidden />
              {claim.dispute.status === "OPEN" ? "Disputed by the shopper" : `Dispute ${claim.dispute.status.toLowerCase()}`}
            </p>
          )}
        </div>
        <div className="flex w-full items-center justify-between gap-4 pl-[60px] text-sm text-ink-muted sm:w-auto sm:justify-end sm:pl-0">
          {claim.isDuplicate && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rust/10 px-2 py-0.5 text-xs font-medium text-rust">
              <Copy className="size-3" aria-hidden />
              Reused receipt
            </span>
          )}
          {claim.score !== undefined ? (
            <span
              title="Automatic check score"
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-semibold tabular",
                scoreBand(claim.score) === "strong" && "bg-moss/15 text-forest",
                scoreBand(claim.score) === "mixed" && "bg-ochre/15 text-ink",
                scoreBand(claim.score) === "weak" && "bg-rust/10 text-rust",
              )}
            >
              <span className="sr-only">Check score </span>
              {claim.score}
            </span>
          ) : claim.analysisStatus === "PENDING" ? (
            <span className="text-xs">Checking…</span>
          ) : null}
          <span className="tabular">
            {claim.method === "ORDER_MATCH" ? "Order match" : `Receipt ${claim.receiptAttempt ?? "?"} of 5`}
          </span>
          <span className="whitespace-nowrap">{formatDate(claim.status === "PENDING" ? claim.createdAt : claim.reviewedAt)}</span>
        </div>
      </Link>
    </li>
  );
}

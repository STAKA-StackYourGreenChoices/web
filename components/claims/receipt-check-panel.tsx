import Link from "next/link";
import { CircleAlert, CircleCheck, CircleX, Copy, Loader2, ScanText } from "lucide-react";
import { formatDate } from "@/lib/format";
import { checkLines, formatRupees, SCORE_LABEL, scoreBand } from "@/lib/receipt-check";
import type { ClaimDetail } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The automatic receipt check: what it read and how well it matches. It
 * only advises; the brand (or STAKA) still decides.
 */
export function ReceiptCheckPanel({ claim, adminBase }: { claim: ClaimDetail; adminBase?: string }) {
  const analysis = claim.analysis;
  if (!analysis) return null;

  return (
    <section aria-labelledby="check-title" className="flex flex-col gap-3 rounded-xl border bg-card p-5 text-sm">
      <h2 id="check-title" className="flex items-center gap-2 font-sans text-base font-semibold tracking-normal">
        <ScanText className="size-4 text-moss" aria-hidden />
        Automatic check
      </h2>

      {analysis.isDuplicate && (
        <p role="alert" className="flex gap-2 rounded-lg border border-rust/40 bg-rust/5 p-3">
          <Copy className="mt-0.5 size-4 shrink-0 text-rust" aria-hidden />
          <span>
            <span className="font-semibold">Reused receipt.</span> Another shopper already sent this exact file.
            {adminBase && analysis.duplicateOfClaimId && (
              <>
                {" "}
                <Link href={`${adminBase}/${analysis.duplicateOfClaimId}`} className="font-medium text-indigo underline underline-offset-4">
                  Open the other claim
                </Link>
              </>
            )}
          </span>
        </p>
      )}

      {analysis.status === "PENDING" && (
        <p className="flex items-center gap-2 text-ink-muted">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          Still checking. Refresh in a minute.
        </p>
      )}
      {analysis.status === "UNREADABLE" && (
        <p className="text-ink-muted">Couldn&apos;t read this receipt: the photo may be blurry or handwritten. Check it by eye.</p>
      )}
      {analysis.status === "FAILED" && (
        <p className="text-ink-muted">
          The check couldn&apos;t run{analysis.error ? ` (${analysis.error})` : ""}. Check the receipt by eye.
        </p>
      )}

      {analysis.status === "DONE" && analysis.score !== undefined && (
        <>
          <p className="flex items-baseline gap-2">
            <span
              className={cn(
                "font-heading text-3xl font-semibold tabular",
                scoreBand(analysis.score) === "strong" && "text-forest",
                scoreBand(analysis.score) === "mixed" && "text-ochre",
                scoreBand(analysis.score) === "weak" && "text-rust",
              )}
            >
              {analysis.score}
            </span>
            <span className="text-ink-muted">/ 100 · {SCORE_LABEL[scoreBand(analysis.score)]}</span>
          </p>
          <ul className="flex flex-col gap-1.5">
            {checkLines(analysis, claim.product.brandName, claim.product.name).map((line) => (
              <li key={line.label} className="flex gap-2">
                {line.ok ? (
                  <CircleCheck className="mt-0.5 size-4 shrink-0 text-moss" aria-label="Yes" />
                ) : (
                  <CircleX className="mt-0.5 size-4 shrink-0 text-rust" aria-label="No" />
                )}
                {line.label}
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 border-t pt-3">
            <dt className="text-ink-muted">Shop</dt>
            <dd>{analysis.shopName ?? "Not found"}</dd>
            <dt className="text-ink-muted">Date</dt>
            <dd>{analysis.purchaseDate ? formatDate(analysis.purchaseDate) : "Not found"}</dd>
            <dt className="text-ink-muted">Total</dt>
            <dd className="tabular">{analysis.totalMinor !== undefined ? formatRupees(analysis.totalMinor) : "Not found"}</dd>
          </dl>
          {analysis.lines.length > 0 && (
            <details className="border-t pt-3">
              <summary className="cursor-pointer font-medium">Lines read ({analysis.lines.length})</summary>
              <ul className="mt-2 flex flex-col gap-1">
                {analysis.lines.map((line, index) => (
                  <li key={`${index}-${line.text}`} className="flex justify-between gap-3">
                    <span className="truncate">{line.text}</span>
                    <span className="tabular text-ink-muted">{formatRupees(line.amountMinor)}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <p className="flex gap-1.5 text-xs text-ink-muted">
            <CircleAlert className="size-3.5 shrink-0" aria-hidden />
            {analysis.source === "pdf-text" ? "Read from the PDF's text." : "Read from the image."} A guide, not a decision.
          </p>
        </>
      )}
    </section>
  );
}

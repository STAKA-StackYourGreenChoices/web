/* eslint-disable @next/next/no-img-element -- receipts are streamed from our own route */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/back-link";
import { PageHeader } from "@/components/page-header";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Dispute } from "@/lib/types";
import { ResolveDispute } from "./resolve-dispute";

export const metadata: Metadata = { title: "Dispute" };

/** The claim, its receipt, the brand's reason and the shopper's message, side by side. */
export default async function DisputePage({ params }: PageProps<"/admin/disputes/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const dispute = await api<Dispute>(`/admin/disputes/${id}`).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const { claim } = dispute;
  const receiptUrl = `/admin/claims/${claim.id}/receipt`;
  const isPdf = claim.receiptMimeType === "application/pdf";

  return (
    <>
      <PageHeader
        back={<BackLink href="/admin/disputes">Disputes</BackLink>}
        title={`${claim.user.name}: ${claim.product.name}`}
        description={`${claim.product.brandName} rejected the receipt on ${formatDate(claim.reviewedAt)}. The shopper asked STAKA to look again on ${formatDate(dispute.createdAt)}.`}
      />
      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-label="Receipt" className="min-w-0">
          {claim.hasReceipt ? (
            isPdf ? (
              <a href={receiptUrl} target="_blank" rel="noopener" className="font-medium text-indigo underline underline-offset-4">
                Open the PDF receipt in a new tab
              </a>
            ) : (
              <a href={receiptUrl} target="_blank" rel="noopener" className="block overflow-hidden rounded-xl border bg-wash">
                <img src={receiptUrl} alt={`Receipt uploaded by ${claim.user.name}`} className="mx-auto max-h-[75vh] w-auto object-contain" />
              </a>
            )
          ) : (
            <p className="text-ink-muted">No receipt on this claim.</p>
          )}
        </section>
        <aside className="flex flex-col gap-6">
          <section className="rounded-xl border bg-card p-5 text-sm">
            <h2 className="font-sans text-base font-semibold tracking-normal">{claim.product.brandName}&apos;s reason</h2>
            <p className="mt-2">&ldquo;{claim.rejectionReason ?? "No reason given"}&rdquo;</p>
          </section>
          <section className="rounded-xl border bg-card p-5 text-sm">
            <h2 className="font-sans text-base font-semibold tracking-normal">The shopper&apos;s message</h2>
            <p className="mt-2">&ldquo;{dispute.message}&rdquo;</p>
            {claim.user.email && <p className="mt-2 text-ink-muted break-all">{claim.user.email}</p>}
          </section>
          <ResolveDispute dispute={dispute} />
          <Link href={`/admin/claims/${claim.id}`} className="text-sm font-medium text-indigo underline underline-offset-4">
            Open the full claim history
          </Link>
        </aside>
      </div>
    </>
  );
}

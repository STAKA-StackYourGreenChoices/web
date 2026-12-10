import type { Metadata } from "next";
import { Ticket } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { PageHeader } from "@/components/page-header";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Redemption } from "@/lib/types";
import { VoucherCode } from "./voucher-code";

export const metadata: Metadata = { title: "My vouchers" };

export default async function VouchersPage() {
  const redemptions = await api<Redemption[]>("/me/redemptions");
  return (
    <>
      <PageHeader back={<BackLink href="/rewards">Rewards</BackLink>} title="My vouchers" description="Codes you've redeemed, newest first." />
      {redemptions.length === 0 ? (
        <div className="mt-8 flex flex-col items-start gap-3 rounded-xl border border-dashed border-line-strong bg-card px-6 py-10 sm:items-center sm:text-center">
          <Ticket className="size-9 text-moss" strokeWidth={1.5} aria-hidden />
          <p className="text-ink-muted">No vouchers yet. Redeem a reward and its code shows up here.</p>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {redemptions.map((item) => {
            const expired = item.expiresAt ? new Date(item.expiresAt) < new Date() : false;
            return (
              <li key={item.id} className="flex flex-col gap-3 rounded-xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-ink-muted">{item.reward.brand.name}</p>
                  <p className="font-semibold">{item.reward.title}</p>
                  <p className="text-sm text-ink-muted">
                    Redeemed {formatDate(item.createdAt)} for {item.pointsSpent.toLocaleString("en-IN")} points
                    {item.expiresAt && (expired ? `. Expired ${formatDate(item.expiresAt)}` : `. Use by ${formatDate(item.expiresAt)}`)}.
                  </p>
                </div>
                <VoucherCode code={item.code} expired={expired} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

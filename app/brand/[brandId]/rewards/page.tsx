import type { Metadata } from "next";
import Link from "next/link";
import { Gift, Plus } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { activeBrand } from "@/lib/brand-access";
import type { ManagedReward } from "@/lib/types";

export const metadata: Metadata = { title: "Rewards" };

const STATUS_LABEL = { DRAFT: "Draft", ACTIVE: "Live", PAUSED: "Paused", ARCHIVED: "Archived" } as const;

export default async function BrandRewardsPage({ params }: PageProps<"/brand/[brandId]/rewards">) {
  const { brandId } = await params;
  await activeBrand(brandId);
  const rewards = await api<ManagedReward[]>(`/brand/${brandId}/rewards`);
  const add = (
    <Button asChild>
      <Link href={`/brand/${brandId}/rewards/new`}>
        <Plus aria-hidden />
        New reward
      </Link>
    </Button>
  );

  return (
    <>
      <PageHeader title="Rewards" description="Vouchers shoppers can swap their STAKA points for." actions={add} />
      {rewards.length === 0 ? (
        <div className="mt-8 flex flex-col items-start gap-3 rounded-xl border border-dashed border-line-strong bg-card px-6 py-10 sm:items-center sm:text-center">
          <Gift className="size-9 text-moss" strokeWidth={1.5} aria-hidden />
          <p className="max-w-[46ch] text-ink-muted">Create a reward, then upload its voucher codes. Shoppers see it once it&apos;s live.</p>
          {add}
        </div>
      ) : (
        <ul className="mt-8 divide-y overflow-hidden rounded-xl border bg-card">
          {rewards.map((reward) => (
            <li key={reward.id}>
              <Link href={`/brand/${brandId}/rewards/${reward.id}`} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-4 hover:bg-wash/60">
                <span className="min-w-0 flex-1 font-medium">{reward.title}</span>
                <span className="text-sm tabular">{reward.pointsCost.toLocaleString("en-IN")} points</span>
                <span className="text-sm tabular text-ink-muted">
                  {reward.stock.available} of {reward.stock.total} codes left
                </span>
                <span className="rounded-full bg-wash px-2 py-0.5 text-xs font-medium">
                  {reward.disabledAt ? "Switched off by STAKA" : STATUS_LABEL[reward.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { PageHeader } from "@/components/page-header";
import { CodesUpload } from "@/components/rewards/codes-upload";
import { DeleteReward } from "@/components/rewards/delete-reward";
import { RewardForm } from "@/components/rewards/reward-form";
import { api, ApiError } from "@/lib/api";
import { activeBrand } from "@/lib/brand-access";
import type { ManagedReward, RewardStats } from "@/lib/types";

export const metadata: Metadata = { title: "Reward" };

export default async function RewardPage({ params }: PageProps<"/brand/[brandId]/rewards/[id]">) {
  const { brandId, id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  await activeBrand(brandId);
  const [reward, stats] = await Promise.all([
    api<ManagedReward>(`/brand/${brandId}/rewards/${id}`).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      throw error;
    }),
    api<RewardStats>(`/brand/${brandId}/rewards/${id}/stats`),
  ]);

  return (
    <>
      <PageHeader
        back={<BackLink href={`/brand/${brandId}/rewards`}>Rewards</BackLink>}
        title={reward.title}
        actions={<DeleteReward brandId={brandId} rewardId={reward.id} />}
      />
      {reward.disabledAt && (
        <p role="status" className="mt-6 flex gap-2 rounded-lg border border-rust/30 bg-rust/5 px-4 py-3 text-sm">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-rust" aria-hidden />
          STAKA switched this reward off: {reward.disabledReason ?? "no reason given"}. Shoppers can&apos;t see it.
        </p>
      )}
      <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-line sm:grid-cols-4">
        {[
          ["Codes left", `${stats.stock.available} / ${stats.stock.total}`],
          ["Redeemed", stats.redemptions],
          ["Last 30 days", stats.redemptionsLast30Days],
          ["Shoppers", stats.uniqueShoppers],
        ].map(([label, value]) => (
          <div key={label} className="bg-card px-4 py-3">
            <dt className="text-sm text-ink-muted">{label}</dt>
            <dd className="font-heading text-2xl font-semibold tabular">{value}</dd>
          </div>
        ))}
      </dl>
      {(
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <RewardForm brandId={brandId} reward={reward} />
          <CodesUpload brandId={brandId} rewardId={reward.id} />
        </div>
      )}
    </>
  );
}

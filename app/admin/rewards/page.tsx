import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { api } from "@/lib/api";
import type { ManagedReward } from "@/lib/types";
import { RewardSwitch } from "./reward-switch";

export const metadata: Metadata = { title: "Rewards" };

/** Every brand's rewards; STAKA can switch off one that breaks the rules. */
export default async function AdminRewardsPage() {
  const rewards = await api<ManagedReward[]>("/admin/rewards");
  return (
    <>
      <PageHeader title="Rewards" description="Every brand's rewards. Switch one off if it misleads shoppers; the brand sees your reason." />
      {rewards.length === 0 ? (
        <p className="mt-8 text-ink-muted">No brand has created a reward yet.</p>
      ) : (
        <ul className="mt-8 divide-y overflow-hidden rounded-xl border bg-card">
          {rewards.map((reward) => (
            <li key={reward.id} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium">{reward.title}</p>
                <p className="text-sm text-ink-muted">
                  {reward.brand.name} · {reward.pointsCost.toLocaleString("en-IN")} points · {reward.status.toLowerCase()} ·{" "}
                  {reward.stock.redeemed} redeemed, {reward.stock.available} left
                </p>
                {reward.disabledAt && <p className="text-sm text-rust">Switched off: {reward.disabledReason}</p>}
              </div>
              <RewardSwitch rewardId={reward.id} title={reward.title} off={Boolean(reward.disabledAt)} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

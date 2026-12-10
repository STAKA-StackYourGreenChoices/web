import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/back-link";
import { PageHeader } from "@/components/page-header";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { PointsHistory, Reward } from "@/lib/types";
import { RedeemButton } from "./redeem-button";

export const metadata: Metadata = { title: "Reward" };

export default async function RewardPage({ params }: PageProps<"/rewards/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [reward, points] = await Promise.all([
    api<Reward>(`/rewards/${id}`).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 404) notFound();
      throw error;
    }),
    api<PointsHistory>("/me/points"),
  ]);

  return (
    <>
      <PageHeader back={<BackLink href="/rewards">Rewards</BackLink>} title={reward.title} description={`From ${reward.brand.name}.`} />
      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          {reward.description && <p className="text-lg">{reward.description}</p>}
          {reward.terms && (
            <section aria-labelledby="terms-title" className="rounded-xl border bg-card p-5 text-sm">
              <h2 id="terms-title" className="font-sans text-base font-semibold tracking-normal">Terms</h2>
              <p className="mt-1 whitespace-pre-line text-ink-muted">{reward.terms}</p>
            </section>
          )}
          {reward.endsAt && <p className="text-sm text-ink-muted">Available until {formatDate(reward.endsAt)}.</p>}
          {reward.brand.websiteUrl && (
            <a href={reward.brand.websiteUrl} target="_blank" rel="noopener nofollow" className="text-sm font-medium text-indigo underline underline-offset-4">
              Visit {reward.brand.name}
            </a>
          )}
        </div>
        <RedeemButton reward={reward} balance={points.balance} />
      </div>
    </>
  );
}

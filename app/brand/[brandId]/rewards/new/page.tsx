import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { PageHeader } from "@/components/page-header";
import { RewardForm } from "@/components/rewards/reward-form";

export const metadata: Metadata = { title: "New reward" };

export default async function NewRewardPage({ params }: PageProps<"/brand/[brandId]/rewards/new">) {
  const { brandId } = await params;
  return (
    <>
      <PageHeader back={<BackLink href={`/brand/${brandId}/rewards`}>Rewards</BackLink>} title="New reward" />
      <div className="mt-8">
        <RewardForm brandId={brandId} />
      </div>
    </>
  );
}

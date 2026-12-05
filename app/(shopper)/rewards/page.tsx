/* eslint-disable @next/next/no-img-element -- reward images come from brand hosts */
import type { Metadata } from "next";
import Link from "next/link";
import { Gift, Ticket } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { imageSrc } from "@/lib/images";
import type { PointsHistory, Reward } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Rewards" };

const HOW_TO_EARN = [
  "Prove you own a piece (receipt or order match)",
  "Share a verified tag for the first time",
  "Share your wardrobe",
  "Add a phone number to your account",
];

export default async function RewardsPage() {
  const [points, rewards] = await Promise.all([api<PointsHistory>("/me/points"), api<Reward[]>("/rewards")]);

  return (
    <>
      <PageHeader
        title="Rewards"
        description="Swap the points you earn for vouchers from the brands on STAKA."
        actions={
          <Button asChild variant="outline">
            <Link href="/rewards/vouchers">
              <Ticket aria-hidden />
              My vouchers
            </Link>
          </Button>
        }
      />

      <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <section aria-labelledby="balance-title" className="rounded-xl border bg-forest p-6 text-paper">
          <h2 id="balance-title" className="font-sans text-sm font-medium tracking-normal text-paper/80">Your points</h2>
          <p className="font-heading text-5xl font-semibold tabular">{points.balance.toLocaleString("en-IN")}</p>
          <p className="mt-2 text-sm text-paper/80">Points expire 12 months after you earn them.</p>
        </section>
        <section aria-labelledby="earn-title" className="rounded-xl border bg-card p-6">
          <h2 id="earn-title" className="font-sans text-base font-semibold tracking-normal">How to earn</h2>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-sm text-ink-muted">
            {HOW_TO_EARN.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section aria-labelledby="catalog-title" className="mt-12">
        <h2 id="catalog-title" className="text-xl font-semibold">Rewards you can get</h2>
        {rewards.length === 0 ? (
          <div className="mt-6 flex flex-col items-start gap-3 rounded-xl border border-dashed border-line-strong bg-card px-6 py-10 sm:items-center sm:text-center">
            <Gift className="size-9 text-moss" strokeWidth={1.5} aria-hidden />
            <p className="text-ink-muted">No rewards right now. Brands add new ones often; check back soon.</p>
          </div>
        ) : (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rewards.map((reward) => {
              const affordable = reward.pointsCost <= points.balance;
              return (
                <li key={reward.id}>
                  <Link
                    href={`/rewards/${reward.id}`}
                    className="flex h-full flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-md"
                  >
                    <div className="flex aspect-[16/9] items-center justify-center bg-wash">
                      {reward.imageUrl ? (
                        <img src={imageSrc(reward.imageUrl)} alt="" loading="lazy" className="size-full object-cover" />
                      ) : (
                        <Gift className="size-10 text-moss" strokeWidth={1.25} aria-hidden />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-1 p-4">
                      <p className="text-sm text-ink-muted">{reward.brand.name}</p>
                      <p className="font-semibold">{reward.title}</p>
                      <p className="mt-auto flex items-center justify-between pt-3 text-sm">
                        <span className={cn("font-semibold tabular", affordable ? "text-forest" : "text-ink-muted")}>
                          {reward.pointsCost.toLocaleString("en-IN")} points
                        </span>
                        {!reward.inStock && <span className="text-rust">Out of stock</span>}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}

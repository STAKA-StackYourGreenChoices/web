"use client";

import { Check, Copy, Gift, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { FormAlert } from "@/components/forms/form-alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { redeemReward } from "@/lib/reward-actions";
import type { Redemption, Reward } from "@/lib/types";

/**
 * Confirm, then redeem. One Idempotency-Key per attempt: a retry after a
 * network error reuses it, so it can never redeem twice.
 */
export function RedeemButton({ reward, balance }: { reward: Reward; balance: number }) {
  const key = useRef<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const [canRetry, setCanRetry] = useState(false);
  const [redemption, setRedemption] = useState<Redemption>();
  const [copied, setCopied] = useState(false);
  const short = reward.pointsCost - balance;

  const redeem = () =>
    startTransition(async () => {
      key.current ??= crypto.randomUUID();
      setError(undefined);
      const result = await redeemReward(reward.id, key.current);
      if (result.ok) {
        setRedemption(result.redemption);
        key.current = null;
        toast.success("Voucher ready");
        return;
      }
      setError(result.message);
      setCanRetry(result.retry);
      if (!result.retry) key.current = null;
    });

  if (redemption) {
    return (
      <section aria-labelledby="voucher-title" className="flex flex-col gap-3 rounded-xl border border-moss/40 bg-moss/10 p-6">
        <h2 id="voucher-title" className="font-sans text-base font-semibold tracking-normal">Your voucher</h2>
        <p className="rounded-lg border bg-card px-4 py-3 text-center font-mono text-xl tracking-wider">{redemption.code}</p>
        <Button
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(redemption.code).catch(() => undefined);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
        >
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
          {copied ? "Copied" : "Copy code"}
        </Button>
        <p className="text-sm text-ink-muted">
          {redemption.pointsSpent.toLocaleString("en-IN")} points used; {redemption.balance.toLocaleString("en-IN")} left. It&apos;s
          saved in <Link href="/rewards/vouchers" className="font-medium text-indigo underline underline-offset-4">My vouchers</Link>.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="redeem-title" className="flex flex-col gap-4 rounded-xl border bg-card p-6">
      <h2 id="redeem-title" className="font-heading text-3xl font-semibold tabular">
        {reward.pointsCost.toLocaleString("en-IN")} <span className="font-sans text-base font-normal text-ink-muted">points</span>
      </h2>
      <p className="text-sm text-ink-muted">You have {balance.toLocaleString("en-IN")} points.</p>
      <FormAlert status={error ? "error" : "idle"} message={error} />
      {!reward.inStock ? (
        <p className="text-sm font-medium text-rust">Out of stock right now.</p>
      ) : short > 0 ? (
        <p className="text-sm">You need {short.toLocaleString("en-IN")} more points for this one.</p>
      ) : canRetry ? (
        <Button onClick={redeem} disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Gift aria-hidden />}
          Try again
        </Button>
      ) : (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button disabled={pending}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Gift aria-hidden />}
              {pending ? "Redeeming…" : "Redeem"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Use {reward.pointsCost.toLocaleString("en-IN")} points?</AlertDialogTitle>
              <AlertDialogDescription>
                You&apos;ll get a {reward.brand.name} voucher code straight away. Points can&apos;t be given back once used.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Not now</AlertDialogCancel>
              <AlertDialogAction onClick={redeem}>Redeem</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </section>
  );
}

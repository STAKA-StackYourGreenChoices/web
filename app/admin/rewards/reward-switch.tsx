"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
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
import { Textarea } from "@/components/ui/textarea";
import { switchOffReward, switchOnReward } from "@/lib/brand-reward-actions";

export function RewardSwitch({ rewardId, title, off }: { rewardId: string; title: string; off: boolean }) {
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [pending, startTransition] = useTransition();
  const run = (action: () => Promise<{ status: string; message?: string }>) =>
    startTransition(async () => {
      const result = await action();
      if (result.status === "error") return void toast.error(result.message);
      toast.success(result.message);
      router.refresh();
    });

  if (off) {
    return (
      <Button variant="outline" size="sm" disabled={pending} onClick={() => run(() => switchOnReward(rewardId))}>
        Switch on
      </Button>
    );
  }
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" className="text-rust hover:text-rust" disabled={pending}>
          Switch off
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Switch off {title}?</AlertDialogTitle>
          <AlertDialogDescription>Shoppers stop seeing it and the brand can&apos;t switch it back on. Vouchers already redeemed keep working.</AlertDialogDescription>
        </AlertDialogHeader>
        <label htmlFor={`reason-${rewardId}`} className="text-sm font-medium">Reason the brand will see</label>
        <Textarea id={`reason-${rewardId}`} value={reason} maxLength={500} onChange={(event) => setReason(event.target.value)} />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => run(() => switchOffReward(rewardId, reason))}>Switch off</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

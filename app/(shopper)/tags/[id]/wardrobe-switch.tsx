"use client";

import { useOptimistic, useTransition } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { setShowInWardrobe } from "../../actions";

/** Lets the owner leave a verified piece out of their public wardrobe. */
export function WardrobeSwitch({ cardId, shown }: { cardId: string; shown: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(shown);
  const [pending, startTransition] = useTransition();

  const toggle = (next: boolean) =>
    startTransition(async () => {
      setOptimistic(next);
      const result = await setShowInWardrobe(cardId, next);
      if (result.status === "error") toast.error(result.message);
    });

  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border bg-card px-5 py-4">
      <div>
        <label htmlFor="show-in-wardrobe" className="font-medium">
          Show in my public wardrobe
        </label>
        <p className="mt-1 text-sm text-ink-muted">
          When you share your wardrobe, this piece {optimistic ? "is" : "isn't"} on it.
        </p>
      </div>
      <Switch id="show-in-wardrobe" checked={optimistic} onCheckedChange={toggle} disabled={pending} className="mt-1" />
    </div>
  );
}

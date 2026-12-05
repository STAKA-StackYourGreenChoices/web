"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api";
import { requireSession } from "@/lib/session";
import type { Redemption } from "@/lib/types";

export type RedeemResult =
  | { ok: true; redemption: Redemption }
  | { ok: false; message: string; retry: boolean };

/**
 * Exchanges points for a voucher. The client makes one Idempotency-Key per
 * attempt and reuses it on retry, so a double tap or a dropped connection
 * never redeems twice.
 */
export async function redeemReward(rewardId: string, idempotencyKey: string): Promise<RedeemResult> {
  await requireSession();
  try {
    const redemption = await api<Redemption>(`/rewards/${rewardId}/redeem`, {
      method: "POST",
      headers: { "idempotency-key": idempotencyKey },
    });
    revalidatePath("/rewards");
    revalidatePath("/rewards/vouchers");
    return { ok: true, redemption };
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 422) return { ok: false, message: "You don't have enough points for this yet.", retry: false };
      if (error.status === 409) return { ok: false, message: error.message, retry: false };
      if (error.status === 503) return { ok: false, message: error.message, retry: true };
      return { ok: false, message: error.message, retry: error.status >= 500 };
    }
    return { ok: false, message: "That didn't go through. Try again; you won't be charged twice.", retry: true };
  }
}

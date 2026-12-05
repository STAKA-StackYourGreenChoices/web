"use server";
import { z } from "zod";
import { api } from "@/lib/api";
import { actionError } from "@/lib/action-error";
import { requireAdmin } from "@/lib/session";
import type { FormState } from "@/lib/form-state";
export async function adjustPoints(userId: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = z.object({ amount: z.coerce.number().int().min(-100000).max(100000).refine(value => value !== 0, "Use a nonzero adjustment."), reason: z.string().trim().min(3).max(500), requestId: z.uuid() }).safeParse(Object.fromEntries(form));
  if (!z.uuid().safeParse(userId).success || !parsed.success) return { status: "error", message: "Enter a nonzero whole number from -100000 to 100000 and a reason of 3–500 characters." };
  try { await api(`/admin/users/${userId}/points`, { method: "POST", json: parsed.data }); }
  catch (error) { return actionError(error); }
  return { status: "success", message: "Points adjustment saved and audited." };
}

"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { actionError } from "@/lib/action-error";
import { requireAdmin } from "@/lib/session";
import { fieldErrorsFrom, type FormState } from "@/lib/form-state";
export async function saveRule(key: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = z.object({ points: z.coerce.number().int().min(0).max(10000), dailyCap: z.coerce.number().int().min(0).max(100000), enabled: z.boolean() }).safeParse({ points: form.get("points"), dailyCap: form.get("dailyCap"), enabled: form.get("enabled") === "on" });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error) };
  try { await api(`/admin/reward-rules/${encodeURIComponent(key)}`, { method: "PATCH", json: parsed.data }); }
  catch (error) { return actionError(error); }
  revalidatePath("/admin/rewards/rules"); return { status: "success", message: "Reward rule saved." };
}

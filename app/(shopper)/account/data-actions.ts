"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { actionError } from "@/lib/action-error";
import { clearSession, requireSession } from "@/lib/session";
import { codeSchema, type OtpState } from "@/lib/otp";
import type { FormState } from "@/lib/form-state";
import type { User } from "@/lib/types";

export async function deletionCode(): Promise<OtpState> {
  await requireSession();
  try {
    const me = await api<User>("/auth/me");
    if (!me.phone || !me.phoneVerified) return { status: "error", message: "A verified phone is required for code confirmation." };
    const result = await api<{ challengeId: string; resendInSeconds: number }>("/auth/otp/request", { method: "POST", token: null, json: { phone: me.phone } });
    return { status: "success", message: "Deletion confirmation code sent to your verified phone.", challengeId: result.challengeId, resendAt: Date.now() + result.resendInSeconds * 1000 };
  } catch (error) { return actionError(error); }
}
export async function deleteAccount(_: FormState, form: FormData): Promise<FormState> {
  await requireSession();
  if (form.get("confirm") !== "DELETE") return { status: "error", message: "Type DELETE to confirm." };
  const mode = form.get("mode");
  const parsed = mode === "password"
    ? z.object({ password: z.string().min(1).max(128) }).safeParse({ password: form.get("password") })
    : codeSchema.safeParse({ challengeId: form.get("challengeId"), code: form.get("code") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  try { await api("/me", { method: "DELETE", json: parsed.data }); }
  catch (error) { return actionError(error); }
  await clearSession();
  redirect("/goodbye");
}

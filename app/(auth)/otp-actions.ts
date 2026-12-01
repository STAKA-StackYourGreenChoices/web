"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { api } from "@/lib/api";
import { actionError } from "@/lib/action-error";
import { requireSession, saveSession } from "@/lib/session";
import { phoneSchema, codeSchema, type OtpState } from "@/lib/otp";
import { safeNext } from "@/lib/safe-next";
import type { AuthTokens } from "@/lib/types";

export async function requestCode(mode: "login" | "link", phone: string): Promise<OtpState> {
  if (mode === "link") await requireSession();
  else if (mode !== "login") return { status: "error", message: "Invalid request." };
  const parsed = phoneSchema.safeParse(phone);
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  try {
    const result = await api<{ challengeId: string; expiresInSeconds: number; resendInSeconds: number }>(
      mode === "link" ? "/me/phone" : "/auth/otp/request",
      { method: "POST", json: { phone: parsed.data }, ...(mode === "login" ? { token: null } : {}) });
    return { status: "success", message: "Code sent. Check your phone.", phone: parsed.data, challengeId: result.challengeId,
      resendAt: Date.now() + result.resendInSeconds * 1000, expiresAt: Date.now() + result.expiresInSeconds * 1000 };
  } catch (error) { return actionError(error); }
}
export async function verifyCode(mode: "login" | "link", data: FormData): Promise<OtpState> {
  if (mode === "link") await requireSession();
  else if (mode !== "login") return { status: "error", message: "Invalid request." };
  const parsed = codeSchema.extend({ name: z.string().trim().min(1).max(100).optional() }).safeParse({
    challengeId: data.get("challengeId"), code: data.get("code"), name: data.get("name") || undefined });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };
  try {
    if (mode === "link") {
      await api("/me/phone/verify", { method: "POST", json: { challengeId: parsed.data.challengeId, code: parsed.data.code } });
      revalidatePath("/account");
      return { status: "success", message: "Phone verified and linked to your account." };
    }
    const result = await api<AuthTokens & { result: "SIGNED_IN" | "NAME_REQUIRED" }>("/auth/otp/verify", { method: "POST", json: parsed.data, token: null });
    if (result.result === "NAME_REQUIRED") return { status: "success", nameRequired: true, message: "What name should we put on your tags?" };
    await saveSession(result);
  } catch (error) { return actionError(error); }
  redirect(safeNext(String(data.get("next") ?? "")));
}

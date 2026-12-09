"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { actionError } from "@/lib/action-error";
import { requireSession } from "@/lib/session";
import { fieldErrorsFrom, type FormState } from "@/lib/form-state";

export async function updateProfile(_: FormState, data: FormData): Promise<FormState> {
  const session = await requireSession();
  const parsed = z.object({ name: z.string().trim().min(1).max(100) }).safeParse({ name: data.get("name") });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error) };
  try { await api(`/users/${session.userId}`, { method: "PATCH", json: parsed.data }); }
  catch (error) { return actionError(error); }
  revalidatePath("/", "layout");
  return { status: "success", message: "Your name is saved.", values: parsed.data };
}
export async function changePassword(_: FormState, data: FormData): Promise<FormState> {
  await requireSession();
  const parsed = z.object({ currentPassword: z.string().min(8), newPassword: z.string().min(8).max(72) })
    .safeParse({ currentPassword: data.get("currentPassword"), newPassword: data.get("newPassword") });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error) };
  try { await api("/auth/change-password", { method: "POST", json: parsed.data }); }
  catch (error) { return actionError(error); }
  return { status: "success", message: "Password changed. Use your new password next time you sign in." };
}

export async function addEmail(_: FormState, data: FormData): Promise<FormState> {
  await requireSession();
  const parsed = z.object({ email: z.email() }).safeParse({ email: String(data.get("email") ?? "").trim().toLowerCase() });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error) };
  try { await api("/me/email", { method: "POST", json: parsed.data }); }
  catch (error) { return actionError(error); }
  revalidatePath("/account");
  return { status: "success", message: "Email added. Check your inbox for the verification link." };
}
export async function setFirstPassword(_: FormState, data: FormData): Promise<FormState> {
  await requireSession();
  const parsed = z.object({ newPassword: z.string().min(8).max(72).refine(value => new TextEncoder().encode(value).length <= 72, "Use at most 72 bytes for your password.") }).safeParse({ newPassword: data.get("newPassword") });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error) };
  try { await api("/me/password", { method: "POST", json: parsed.data }); }
  catch (error) { return actionError(error); }
  revalidatePath("/account");
  return { status: "success", message: "Password set. Other sessions will need to sign in again." };
}
export async function removePhone(): Promise<FormState> {
  await requireSession();
  try { await api("/me/phone", { method: "DELETE" }); }
  catch (error) { return actionError(error); }
  revalidatePath("/account");
  return { status: "success", message: "Phone removed. Use your verified email and password to sign in." };
}

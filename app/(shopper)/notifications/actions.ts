"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { actionError } from "@/lib/action-error";
import { requireSession } from "@/lib/session";
import type { FormState } from "@/lib/form-state";
export async function markRead(id: string | null, previous: FormState): Promise<FormState> {
  void previous;
  await requireSession();
  if (id && !z.uuid().safeParse(id).success) return { status: "error", message: "Invalid notification." };
  try { await api(id ? `/me/notifications/${id}/read` : "/me/notifications/read-all", { method: id ? "PATCH" : "POST" }); }
  catch (error) { return actionError(error); }
  revalidatePath("/", "layout"); return { status: "success", message: id ? "Marked as read." : "All notifications marked as read." };
}
export async function savePreferences(_: FormState, form: FormData): Promise<FormState> {
  await requireSession();
  try { await api("/me/notification-settings", { method: "PATCH", json: { email: form.get("email") === "on", push: form.get("push") === "on", brandClaims: form.get("brandClaims") === "on" } }); }
  catch (error) { return actionError(error); }
  revalidatePath("/account"); return { status: "success", message: "Notification preferences saved." };
}

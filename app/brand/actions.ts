"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { actionError } from "@/lib/action-error";
import { activeBrand } from "@/lib/brand-access";
import { requireAdmin, requireSession } from "@/lib/session";
import { applicationValues, brandFields } from "@/lib/brand-form";
import { fieldErrorsFrom, type FormState } from "@/lib/form-state";
import type { BrandApplication } from "@/lib/types";

export async function submitApplication(id: string | null, _: FormState, form: FormData): Promise<FormState> {
  await requireSession();
  if (id) {
    if (!z.uuid().safeParse(id).success) return { status: "error", message: "Invalid application." };
    const owned = await api<BrandApplication[]>("/me/brand-applications");
    if (!owned.some(brand => brand.id === id && brand.status === "REJECTED")) return { status: "error", message: "Only your rejected applications can be resubmitted." };
  }
  const values = applicationValues(form);
  const parsed = (id ? brandFields.partial() : brandFields).safeParse(values);
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error), values };
  const payload = new FormData();
  for (const [key, value] of Object.entries(parsed.data)) if (value !== undefined) payload.set(key, value);
  for (const key of ["logo", "document"]) {
    const file = form.get(key);
    if (!(file instanceof File) || !file.size) { if (!id) return { status: "error", message: `Choose a ${key} file.`, values }; continue; }
    const allowed = key === "logo" ? ["image/jpeg", "image/png", "image/webp"] : ["image/jpeg", "image/png", "image/webp", "application/pdf"];
    if (file.size > 5 * 1024 * 1024 || !allowed.includes(file.type)) return { status: "error", message: `${key} must be a supported file no larger than 5 MB.`, values };
    payload.set(key, file);
  }
  try { await api(id ? `/brand-applications/${id}` : "/brand-applications", { method: id ? "PATCH" : "POST", form: payload }); }
  catch (error) { return { ...actionError(error), values }; }
  revalidatePath("/brand/status"); redirect("/brand/status");
}
export async function saveBrand(id: string, _: FormState, form: FormData): Promise<FormState> {
  await activeBrand(id, true);
  const parsed = brandFields.safeParse(applicationValues(form));
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error) };
  try { await api(`/brand/${id}`, { method: "PATCH", json: parsed.data }); }
  catch (error) { return actionError(error); }
  revalidatePath(`/brand/${id}`, "layout"); return { status: "success", message: "Brand settings saved.", values: parsed.data };
}
export async function acceptInvite(token: string, _: FormState): Promise<FormState> {
  void _;
  await requireSession();
  if (!/^[a-f0-9]{64}$/.test(token)) return { status: "error", message: "This invitation link is invalid." };
  try { await api("/brand-invites/accept", { method: "POST", json: { token } }); }
  catch (error) { return actionError(error); }
  revalidatePath("/", "layout"); redirect("/brand/status");
}
export async function inviteMember(id: string, _: FormState, form: FormData): Promise<FormState> {
  await activeBrand(id, true);
  const parsed = z.object({ kind: z.enum(["email", "phone"]), contact: z.string().trim().min(1), role: z.enum(["OWNER", "MEMBER"]) }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "Choose a contact and role." };
  const { kind, contact, role } = parsed.data;
  if (!(kind === "email" ? z.email() : z.string().regex(/^\+[1-9]\d{7,14}$/)).safeParse(contact).success) return { status: "error", message: `Enter a valid ${kind}.` };
  try {
    const result = await api<{ token: string }>(`/brand/${id}/invites`, { method: "POST", json: { [kind]: contact, role } });
    return { status: "success", message: "Invitation created. Share this link privately; it expires in seven days.", values: { invitePath: `/brand/invite?token=${result.token}` } };
  } catch (error) { return actionError(error); }
}
export async function removeMember(id: string, memberId: string, _: FormState): Promise<FormState> {
  void _;
  await activeBrand(id, true);
  if (!z.uuid().safeParse(memberId).success) return { status: "error", message: "Invalid member." };
  try { await api(`/brand/${id}/members/${memberId}`, { method: "DELETE" }); }
  catch (error) { return actionError(error); }
  revalidatePath(`/brand/${id}/team`); return { status: "success", message: "Member removed." };
}
export async function reviewBrand(id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = z.object({ action: z.enum(["approve", "reject", "suspend", "reinstate"]), reason: z.string().trim().min(3).max(500) }).safeParse(Object.fromEntries(form));
  if (!z.uuid().safeParse(id).success || !parsed.success) return { status: "error", message: "Choose a decision and provide a reason of 3–500 characters." };
  try { await api(`/admin/brands/${id}/review`, { method: "POST", json: parsed.data }); }
  catch (error) { return actionError(error); }
  revalidatePath("/admin/brands", "layout"); return { status: "success", message: "Review saved." };
}

"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { requireAdmin, requireSession } from "@/lib/session";

const failure = (error: unknown, fallback: string): FormState => ({
  status: "error",
  message: error instanceof ApiError ? error.message : fallback,
});

function reasonFrom(formData: FormData, field: string, min: number, max: number) {
  const value = String(formData.get(field) ?? "").trim();
  if (value.length < min) return { error: `Write at least ${min} characters` };
  if (value.length > max) return { error: `Keep it under ${max} characters`, value };
  return { value };
}

/* ---------- Brand teams ---------- */

export async function approveBrandClaim(brandId: string, claimId: string): Promise<FormState> {
  await requireSession();
  try {
    await api(`/brand/${brandId}/claims/${claimId}/approve`, { method: "POST" });
  } catch (error) {
    return failure(error, "The claim couldn't be approved. Try again.");
  }
  revalidatePath(`/brand/${brandId}/claims`);
  return { status: "success", message: "Approved. The shopper is now the verified owner." };
}

export async function rejectBrandClaim(
  brandId: string,
  claimId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireSession();
  const reason = reasonFrom(formData, "reason", 3, 500);
  if (reason.error) {
    return {
      status: "error",
      fieldErrors: { reason: [reason.error === "Write at least 3 characters" ? "Tell the shopper what was wrong so they can fix it" : reason.error] },
      values: { reason: reason.value ?? "" },
    };
  }
  try {
    await api(`/brand/${brandId}/claims/${claimId}/reject`, { method: "POST", json: { reason: reason.value } });
  } catch (error) {
    return { ...failure(error, "The claim couldn't be rejected. Try again."), values: { reason: reason.value! } };
  }
  revalidatePath(`/brand/${brandId}/claims`);
  return { status: "success", message: "Rejected. The shopper will see your reason." };
}

/* ---------- STAKA admins ---------- */

export async function overruleClaim(claimId: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const decision = formData.get("decision") === "APPROVE" ? "APPROVE" : "REJECT";
  const reason = reasonFrom(formData, "reason", 3, 500);
  if (reason.error) return { status: "error", fieldErrors: { reason: [reason.error] }, values: { reason: reason.value ?? "" } };
  try {
    await api(`/admin/claims/${claimId}/override`, { method: "POST", json: { decision, reason: reason.value } });
  } catch (error) {
    return failure(error, "The decision couldn't be changed. Try again.");
  }
  revalidatePath("/admin/claims");
  revalidatePath(`/admin/claims/${claimId}`);
  return {
    status: "success",
    message: decision === "APPROVE" ? "Overruled: the piece is now verified." : "Overruled: the claim is rejected.",
  };
}

export async function resolveDispute(disputeId: string, _: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const outcome = formData.get("outcome") === "OVERTURN" ? "OVERTURN" : "UPHOLD";
  const note = reasonFrom(formData, "note", 3, 500);
  if (note.error) return { status: "error", fieldErrors: { note: [note.error] }, values: { note: note.value ?? "" } };
  try {
    await api(`/admin/disputes/${disputeId}/resolve`, { method: "POST", json: { outcome, note: note.value } });
  } catch (error) {
    return failure(error, "The dispute couldn't be resolved. Try again.");
  }
  revalidatePath("/admin/disputes");
  return {
    status: "success",
    message: outcome === "OVERTURN" ? "Overturned: the piece is now verified." : "Upheld: the brand's decision stands.",
  };
}

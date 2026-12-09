"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { fieldErrorsFrom, textValues, type FormState } from "@/lib/form-state";
import { requireAdmin } from "@/lib/session";
import type { BrandSummary } from "@/lib/types";

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be ${max} characters or fewer`)
    .transform((value) => value || undefined);

const optionalUrl = z
  .string()
  .trim()
  .transform((value) => value || undefined)
  .pipe(
    z
      .url({ protocol: /^https?$/, message: "Enter a full link starting with https://" })
      .optional(),
  );

/* ---------- Products ---------- */

/** Hides a product from scans and search (or shows it again). */
export async function setProductHidden(productId: string, hidden: boolean, reason?: string): Promise<FormState> {
  await requireAdmin();
  const trimmed = reason?.trim();
  try {
    await api(`/admin/products/${productId}/${hidden ? "hide" : "unhide"}`, {
      method: "POST",
      json: hidden && trimmed && trimmed.length >= 3 ? { reason: trimmed.slice(0, 500) } : {},
    });
  } catch (error) {
    return {
      status: "error",
      message: error instanceof ApiError ? error.message : "That couldn't be saved. Try again.",
    };
  }
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}`);
  return { status: "success" };
}

/* ---------- Brands ---------- */

const brandSchema = z.object({
  name: z.string().trim().min(1, "Enter the brand name").max(100, "Use 100 characters or fewer"),
  description: optionalText(1000, "Description"),
  logoUrl: optionalUrl,
});

export async function saveBrand(
  brandId: string | null,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const values = textValues(formData);
  const parsed = brandSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: fieldErrorsFrom(parsed.error), values };
  }
  const body = {
    name: parsed.data.name,
    description: parsed.data.description ?? (brandId ? null : undefined),
    logoUrl: parsed.data.logoUrl ?? (brandId ? null : undefined),
  };
  try {
    await api<BrandSummary>(brandId ? `/brands/${brandId}` : "/brands", {
      method: brandId ? "PATCH" : "POST",
      json: body,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      return { status: "error", fieldErrors: { name: ["A brand with this name already exists"] }, values };
    }
    return {
      status: "error",
      message: error instanceof ApiError ? error.message : "The brand couldn't be saved. Try again.",
      values,
    };
  }
  revalidatePath("/admin/brands");
  revalidatePath("/admin/products");
  return { status: "success", message: brandId ? "Brand updated" : "Brand added" };
}

export async function deleteBrand(brandId: string): Promise<FormState> {
  await requireAdmin();
  try {
    await api(`/brands/${brandId}`, { method: "DELETE" });
  } catch (error) {
    return {
      status: "error",
      message: error instanceof ApiError ? error.message : "The brand couldn't be deleted. Try again.",
    };
  }
  revalidatePath("/admin/brands");
  return { status: "success", message: "Brand deleted" };
}

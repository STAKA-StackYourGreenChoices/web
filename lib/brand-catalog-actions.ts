"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { requireSession } from "@/lib/session";

const MAX_CERTIFICATE_BYTES = 10 * 1024 * 1024;

export async function deleteBrandProduct(brandId: string, productId: string): Promise<FormState> {
  await requireSession();
  try {
    await api(`/brand/${brandId}/products/${productId}`, { method: "DELETE" });
  } catch (error) {
    return {
      status: "error",
      message: error instanceof ApiError ? error.message : "The product couldn't be deleted. Try again.",
    };
  }
  revalidatePath(`/brand/${brandId}/products`);
  return { status: "success", message: "Product deleted" };
}

/** Stores the certificate behind "verified" figures (PDF or image, up to 10 MB). */
export async function uploadCertificate(
  brandId: string,
  productId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireSession();
  const file = formData.get("certificate");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", fieldErrors: { certificate: ["Choose the certificate (PDF or photo)"] } };
  }
  if (file.size > MAX_CERTIFICATE_BYTES) {
    return { status: "error", fieldErrors: { certificate: ["The file is over 10 MB"] } };
  }
  const form = new FormData();
  form.append("file", file, file.name);
  try {
    await api(`/brand/${brandId}/products/${productId}/certificate`, { method: "POST", form });
  } catch (error) {
    const message = error instanceof ApiError ? error.message : "The certificate couldn't be uploaded. Try again.";
    return { status: "error", fieldErrors: { certificate: [message] } };
  }
  revalidatePath(`/brand/${brandId}/products/${productId}`);
  return { status: "success", message: "Certificate saved" };
}

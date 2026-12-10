"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { fieldErrorsFrom, textValues, type FormState } from "@/lib/form-state";
import { requireAdmin, requireSession } from "@/lib/session";
import type { CodeUploadReport, ManagedReward } from "@/lib/types";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Use ${max} characters or fewer`)
    .transform((value) => value || undefined);

const rewardSchema = z
  .object({
    title: z.string().trim().min(3, "Give the reward a short title").max(120, "Use 120 characters or fewer"),
    description: optional(2000),
    terms: optional(2000),
    imageUrl: z
      .string()
      .trim()
      .transform((value) => value || undefined)
      .pipe(z.url({ protocol: /^https?$/, message: "Enter a full link starting with https://" }).optional()),
    pointsCost: z.coerce.number({ message: "Enter a number" }).int("Whole points only").min(1, "At least 1 point").max(1_000_000),
    maxPerUser: z.coerce.number().int().min(1, "At least 1").max(100, "At most 100"),
    status: z.enum(["DRAFT", "ACTIVE", "PAUSED", "ARCHIVED"]),
    startsAt: z.string().trim().optional(),
    endsAt: z.string().trim().optional(),
  })
  .refine((data) => !data.startsAt || !data.endsAt || data.endsAt > data.startsAt, {
    path: ["endsAt"],
    message: "The end date must be after the start date",
  });

const day = (value?: string) => (value ? new Date(`${value}T00:00:00`).toISOString() : undefined);

export type RewardFormState = FormState & { rewardId?: string };

export async function saveReward(
  brandId: string,
  rewardId: string | null,
  _: RewardFormState,
  formData: FormData,
): Promise<RewardFormState> {
  await requireSession();
  const values = textValues(formData);
  const parsed = rewardSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", message: "Some details need fixing.", fieldErrors: fieldErrorsFrom(parsed.error), values };
  }
  const data = parsed.data;
  const body = {
    title: data.title,
    description: data.description ?? (rewardId ? null : undefined),
    terms: data.terms ?? (rewardId ? null : undefined),
    imageUrl: data.imageUrl ?? (rewardId ? null : undefined),
    pointsCost: data.pointsCost,
    maxPerUser: data.maxPerUser,
    status: data.status,
    startsAt: day(data.startsAt) ?? (rewardId ? null : undefined),
    endsAt: day(data.endsAt) ?? (rewardId ? null : undefined),
  };
  try {
    const reward = await api<ManagedReward>(
      rewardId ? `/brand/${brandId}/rewards/${rewardId}` : `/brand/${brandId}/rewards`,
      { method: rewardId ? "PATCH" : "POST", json: body },
    );
    revalidatePath(`/brand/${brandId}/rewards`);
    return { status: "success", message: rewardId ? "Changes saved" : "Reward created", rewardId: reward.id, values };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof ApiError ? error.message : "The reward couldn't be saved. Try again.",
      values,
    };
  }
}

export async function deleteReward(brandId: string, rewardId: string): Promise<FormState> {
  await requireSession();
  try {
    await api(`/brand/${brandId}/rewards/${rewardId}`, { method: "DELETE" });
  } catch (error) {
    return { status: "error", message: error instanceof ApiError ? error.message : "That didn't work. Try again." };
  }
  revalidatePath(`/brand/${brandId}/rewards`);
  return { status: "success", message: "Removed (archived if it was already redeemed)" };
}

export type CodeUploadResult = { ok: true; report: CodeUploadReport } | { ok: false; message: string };

export async function uploadVoucherCodes(brandId: string, rewardId: string, formData: FormData): Promise<CodeUploadResult> {
  await requireSession();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a CSV file of codes." };
  if (!/\.csv$/i.test(file.name)) return { ok: false, message: "Save the codes as a .csv file." };
  if (file.size > 2 * 1024 * 1024) return { ok: false, message: "The file is larger than 2 MB." };
  const form = new FormData();
  form.append("file", file, file.name);
  try {
    const report = await api<CodeUploadReport>(`/brand/${brandId}/rewards/${rewardId}/codes`, { method: "POST", form });
    revalidatePath(`/brand/${brandId}/rewards/${rewardId}`);
    return { ok: true, report };
  } catch (error) {
    return { ok: false, message: error instanceof ApiError ? error.message : "The codes couldn't be uploaded." };
  }
}

/* ---------- STAKA admins ---------- */

export async function switchOffReward(rewardId: string, reason: string): Promise<FormState> {
  await requireAdmin();
  const trimmed = reason.trim();
  if (trimmed.length < 3) return { status: "error", message: "Give the brand a reason (3 characters or more)." };
  try {
    await api(`/admin/rewards/${rewardId}/deactivate`, { method: "POST", json: { reason: trimmed.slice(0, 500) } });
  } catch (error) {
    return { status: "error", message: error instanceof ApiError ? error.message : "That didn't work. Try again." };
  }
  revalidatePath("/admin/rewards");
  return { status: "success", message: "Switched off" };
}

export async function switchOnReward(rewardId: string): Promise<FormState> {
  await requireAdmin();
  try {
    await api(`/admin/rewards/${rewardId}/reactivate`, { method: "POST" });
  } catch (error) {
    return { status: "error", message: error instanceof ApiError ? error.message : "That didn't work. Try again." };
  }
  revalidatePath("/admin/rewards");
  return { status: "success", message: "Switched back on" };
}

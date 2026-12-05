"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
import { TextField } from "@/components/forms/text-field";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { saveReward, type RewardFormState } from "@/lib/brand-reward-actions";
import type { ManagedReward } from "@/lib/types";

const STATUSES = [
  { value: "DRAFT", label: "Draft: only your team sees it" },
  { value: "ACTIVE", label: "Live: shoppers can redeem it" },
  { value: "PAUSED", label: "Paused" },
  { value: "ARCHIVED", label: "Archived" },
];

const dateOnly = (iso?: string) => (iso ? iso.slice(0, 10) : undefined);

export function RewardForm({ brandId, reward }: { brandId: string; reward?: ManagedReward }) {
  const router = useRouter();
  const [state, action] = useActionState(saveReward.bind(null, brandId, reward?.id ?? null), { status: "idle" } as RewardFormState);
  const handled = useRef<RewardFormState | null>(null);
  useEffect(() => {
    if (state.status !== "success" || handled.current === state) return;
    handled.current = state;
    toast.success(state.message);
    if (!reward && state.rewardId) router.push(`/brand/${brandId}/rewards/${state.rewardId}`);
    else router.refresh();
  }, [state, reward, router, brandId]);
  const errors = state.fieldErrors ?? {};
  const value = (key: string, fallback?: string | number) => state.values?.[key] ?? (fallback === undefined ? undefined : String(fallback));

  return (
    <form action={action} noValidate className="flex max-w-[640px] flex-col gap-5">
      <FormAlert status={state.status === "error" ? "error" : "idle"} message={state.message} />
      <TextField name="title" label="Title" required maxLength={120} defaultValue={value("title", reward?.title)} errors={errors.title} hint="What the shopper gets, e.g. ₹500 off your next order." />
      <Field data-invalid={errors.description ? true : undefined}>
        <FieldLabel htmlFor="field-description">Description</FieldLabel>
        <Textarea id="field-description" name="description" maxLength={2000} defaultValue={value("description", reward?.description)} />
        {errors.description && <FieldError>{errors.description.join(" ")}</FieldError>}
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="pointsCost" label="Points" inputMode="numeric" required defaultValue={value("pointsCost", reward?.pointsCost)} errors={errors.pointsCost} className="tabular" />
        <TextField name="maxPerUser" label="Times one shopper can redeem it" inputMode="numeric" defaultValue={value("maxPerUser", reward?.maxPerUser ?? 1)} errors={errors.maxPerUser} className="tabular" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="startsAt" label="Starts" type="date" defaultValue={value("startsAt", dateOnly(reward?.startsAt))} errors={errors.startsAt} hint="Optional." />
        <TextField name="endsAt" label="Ends" type="date" defaultValue={value("endsAt", dateOnly(reward?.endsAt))} errors={errors.endsAt} hint="Optional." />
      </div>
      <TextField name="imageUrl" label="Image link" type="url" placeholder="https://" defaultValue={value("imageUrl", reward?.imageUrl)} errors={errors.imageUrl} hint="Optional." />
      <Field data-invalid={errors.terms ? true : undefined}>
        <FieldLabel htmlFor="field-terms">Terms</FieldLabel>
        <Textarea id="field-terms" name="terms" maxLength={2000} defaultValue={value("terms", reward?.terms)} />
        <FieldDescription>Where and how the code works, minimum order, and so on.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel htmlFor="field-status">Status</FieldLabel>
        <select id="field-status" name="status" defaultValue={value("status", reward?.status ?? "DRAFT")} className="h-10 rounded-md border bg-card px-3">
          {STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
        <FieldDescription>Live rewards need voucher codes in stock to be redeemable.</FieldDescription>
      </Field>
      <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
        <Button asChild variant="ghost">
          <Link href={`/brand/${brandId}/rewards`}>Cancel</Link>
        </Button>
        <SubmitButton pendingLabel="Saving…">{reward ? "Save changes" : "Create reward"}</SubmitButton>
      </div>
    </form>
  );
}

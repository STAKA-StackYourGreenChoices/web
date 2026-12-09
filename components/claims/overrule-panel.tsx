"use client";

import { BadgeCheck, CircleX, Gavel } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { overruleClaim } from "@/lib/claim-actions";
import { decidedByLabel } from "@/lib/claims-scope";
import { formatDate } from "@/lib/format";
import { idle, type FormState } from "@/lib/form-state";
import type { ClaimDetail } from "@/lib/types";

/**
 * STAKA no longer decides claims day to day (brands do), but can overrule
 * any outcome. Approving verifies the piece; rejecting an approved claim
 * un-verifies it and stops its public link.
 */
export function OverrulePanel({ claim }: { claim: ClaimDetail }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(overruleClaim.bind(null, claim.id), idle);
  const handled = useRef<FormState | null>(null);
  useEffect(() => {
    if (state.status !== "success" || handled.current === state) return;
    handled.current = state;
    toast.success(state.message);
    setOpen(false);
    router.refresh();
  }, [state, router]);

  const by = decidedByLabel(claim.decidedBy, claim.product.brandName);
  const target = claim.status === "APPROVED" ? "REJECT" : "APPROVE";
  const errors = state.fieldErrors?.reason;

  return (
    <section aria-labelledby="overrule-title" className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <h2 id="overrule-title" className="font-sans text-base font-semibold tracking-normal">Decision</h2>
      <p className="flex items-center gap-2 text-sm">
        {claim.status === "APPROVED" ? (
          <BadgeCheck className="size-4 text-forest" aria-hidden />
        ) : claim.status === "REJECTED" ? (
          <CircleX className="size-4 text-rust" aria-hidden />
        ) : null}
        {claim.status === "PENDING"
          ? `Waiting for ${claim.product.brandName} since ${formatDate(claim.createdAt)}`
          : `${claim.status === "APPROVED" ? "Approved" : "Rejected"} ${formatDate(claim.reviewedAt)}${by ? ` by ${by}` : ""}`}
      </p>
      {claim.rejectionReason && <p className="text-sm">Reason given: &ldquo;{claim.rejectionReason}&rdquo;</p>}

      {!open ? (
        <Button variant="outline" className="self-start" onClick={() => setOpen(true)}>
          <Gavel aria-hidden />
          Overrule
        </Button>
      ) : (
        <form action={action} noValidate className="flex flex-col gap-4 border-t pt-4">
          <FormAlert status={state.status === "error" ? "error" : "idle"} message={state.message} />
          <input type="hidden" name="decision" value={target} />
          <p className="text-sm font-medium">
            {target === "APPROVE"
              ? "Approve: the shopper becomes the verified owner."
              : "Reject: the piece is no longer verified and its public link stops."}
          </p>
          <Field data-invalid={errors ? true : undefined}>
            <FieldLabel htmlFor="field-overrule-reason">Why STAKA is overruling</FieldLabel>
            <Textarea
              id="field-overrule-reason"
              name="reason"
              maxLength={500}
              defaultValue={state.values?.reason}
              aria-invalid={errors ? true : undefined}
            />
            <FieldDescription>
              {target === "REJECT" ? "The shopper sees this." : "Kept in the audit log."}
            </FieldDescription>
            {errors && <FieldError>{errors.join(" ")}</FieldError>}
          </Field>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <SubmitButton variant={target === "REJECT" ? "destructive" : "default"} pendingLabel="Saving…">
              {target === "APPROVE" ? "Overrule and approve" : "Overrule and reject"}
            </SubmitButton>
          </div>
        </form>
      )}
    </section>
  );
}

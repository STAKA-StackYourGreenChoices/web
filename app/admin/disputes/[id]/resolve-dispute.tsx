"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { resolveDispute } from "@/lib/claim-actions";
import { formatDate } from "@/lib/format";
import { idle, type FormState } from "@/lib/form-state";
import type { Dispute } from "@/lib/types";
import { cn } from "@/lib/utils";

const OUTCOMES = [
  { value: "UPHOLD", label: "Uphold", help: "The brand was right. The rejection stands." },
  { value: "OVERTURN", label: "Overturn", help: "The brand was wrong. The piece becomes verified." },
] as const;

export function ResolveDispute({ dispute }: { dispute: Dispute }) {
  const router = useRouter();
  const [outcome, setOutcome] = useState<"UPHOLD" | "OVERTURN">("UPHOLD");
  const [state, action] = useActionState(resolveDispute.bind(null, dispute.id), idle);
  const handled = useRef<FormState | null>(null);
  useEffect(() => {
    if (state.status !== "success" || handled.current === state) return;
    handled.current = state;
    toast.success(state.message);
    router.refresh();
  }, [state, router]);

  if (dispute.status !== "OPEN") {
    return (
      <section className="rounded-xl border bg-card p-5 text-sm">
        <p className="font-semibold">
          {dispute.status === "OVERTURNED" ? "Overturned" : "Upheld"} {formatDate(dispute.resolvedAt)}
          {dispute.resolvedByName && ` by ${dispute.resolvedByName}`}
        </p>
        {dispute.resolutionNote && <p className="mt-2">&ldquo;{dispute.resolutionNote}&rdquo;</p>}
      </section>
    );
  }

  const errors = state.fieldErrors?.note;
  return (
    <form action={action} noValidate className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <h2 className="font-sans text-base font-semibold tracking-normal">Your decision</h2>
      <FormAlert status={state.status === "error" ? "error" : "idle"} message={state.message} />
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">Outcome</legend>
        {OUTCOMES.map((item) => (
          <label
            key={item.value}
            className={cn(
              "flex cursor-pointer gap-3 rounded-lg border p-3 text-sm",
              outcome === item.value && "border-forest bg-moss/10",
            )}
          >
            <input
              type="radio"
              name="outcome"
              value={item.value}
              checked={outcome === item.value}
              onChange={() => setOutcome(item.value)}
              className="mt-1"
            />
            <span>
              <span className="font-medium">{item.label}</span>
              <span className="block text-ink-muted">{item.help}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <Field data-invalid={errors ? true : undefined}>
        <FieldLabel htmlFor="field-note">Note</FieldLabel>
        <Textarea id="field-note" name="note" maxLength={500} defaultValue={state.values?.note} aria-invalid={errors ? true : undefined} />
        <FieldDescription>The shopper and the brand both see this.</FieldDescription>
        {errors && <FieldError>{errors.join(" ")}</FieldError>}
      </Field>
      <SubmitButton pendingLabel="Saving…">{outcome === "OVERTURN" ? "Overturn and verify" : "Uphold the rejection"}</SubmitButton>
    </form>
  );
}

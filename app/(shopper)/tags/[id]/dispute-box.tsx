"use client";

import { MessageSquareWarning } from "lucide-react";
import { useActionState, useState } from "react";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { idle } from "@/lib/form-state";
import type { Ownership } from "@/lib/types";
import { disputeClaim } from "../../actions";

/**
 * After a brand turns a receipt down, the shopper can ask STAKA to look
 * again, once. Shows the request and STAKA's answer afterwards.
 */
export function DisputeBox({ cardId, ownership }: { cardId: string; ownership: Ownership }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [state, action] = useActionState(disputeClaim.bind(null, cardId), idle);
  const dispute = ownership.dispute;

  if (dispute) {
    return (
      <div className="mt-3 rounded-lg border bg-card p-4 text-sm text-ink">
        <p className="flex items-center gap-2 font-medium">
          <MessageSquareWarning className="size-4" aria-hidden />
          {dispute.status === "OPEN"
            ? "You asked STAKA to look again. We'll reply here."
            : dispute.status === "OVERTURNED"
              ? "STAKA looked again and accepted your receipt."
              : "STAKA looked again and agrees with the brand."}
        </p>
        {dispute.resolutionNote && <p className="mt-1 text-ink-muted">STAKA: {dispute.resolutionNote}</p>}
      </div>
    );
  }
  if (!ownership.canDispute) return null;

  if (!open) {
    return (
      <Button variant="outline" size="sm" className="mt-3" onClick={() => setOpen(true)}>
        <MessageSquareWarning aria-hidden />
        Ask STAKA to look again
      </Button>
    );
  }

  const errors = state.fieldErrors?.message;
  return (
    <form action={action} noValidate className="mt-3 flex flex-col gap-3 rounded-lg border bg-card p-4">
      <FormAlert status={state.status === "error" ? "error" : "idle"} message={state.message} />
      <Field data-invalid={errors ? true : undefined}>
        <FieldLabel htmlFor="field-dispute">What should STAKA know?</FieldLabel>
        <Textarea
          id="field-dispute"
          name="message"
          maxLength={1000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={errors ? true : undefined}
        />
        <FieldDescription>
          10 to 1,000 characters. You can ask once for this receipt. {message.length}/1000
        </FieldDescription>
        {errors && <FieldError>{errors.join(" ")}</FieldError>}
      </Field>
      <div className="flex gap-2">
        <SubmitButton pendingLabel="Sending…">Send to STAKA</SubmitButton>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

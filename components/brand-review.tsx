"use client";
import { useActionState } from "react";
import { reviewBrand } from "@/app/brand/actions";
import { idle } from "@/lib/form-state";
import type { BrandStatus } from "@/lib/types";
import { TextField } from "@/components/forms/text-field";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
export function BrandReview({ id, status }: { id: string; status: BrandStatus }) {
  const [state, action] = useActionState(reviewBrand.bind(null, id), idle);
  const decisions = status === "PENDING" ? ["approve", "reject"] : status === "ACTIVE" ? ["suspend"] : status === "SUSPENDED" ? ["reinstate"] : [];
  if (!decisions.length) return <p>The owner can edit and resubmit this rejected application.</p>;
  return <form action={action} className="max-w-xl space-y-5"><FormAlert status={state.status} message={state.message} /><label className="block">Decision<select name="action" className="mt-2 block min-h-11 rounded-lg border border-line bg-paper px-3">{decisions.map(decision => <option value={decision} key={decision}>{decision[0].toUpperCase() + decision.slice(1)}</option>)}</select></label><TextField name="reason" label="Reason for this decision" minLength={3} maxLength={500} required /><SubmitButton pendingLabel="Saving decision…">Save decision</SubmitButton></form>;
}

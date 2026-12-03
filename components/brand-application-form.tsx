"use client";
import { useActionState } from "react";
import { submitApplication, saveBrand } from "@/app/brand/actions";
import { idle } from "@/lib/form-state";
import type { BrandProfile } from "@/lib/types";
import { TextField } from "@/components/forms/text-field";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
export function BrandApplicationForm({ id, profile, settings = false }: { id?: string; profile?: BrandProfile; settings?: boolean }) {
  const [state, action] = useActionState(settings ? saveBrand.bind(null, id!) : submitApplication.bind(null, id ?? null), idle);
  return <form action={action} className="max-w-xl space-y-5"><FormAlert status={state.status} message={state.message} />
    {([{ name: "name", label: "Brand name" }, { name: "contactName", label: "Contact name" }, { name: "contactEmail", label: "Contact email", type: "email" }, { name: "contactPhone", label: "Contact phone", type: "tel", optional: true }, { name: "websiteUrl", label: "Website", type: "url", optional: true }, { name: "description", label: "Description", optional: true }] as const).map(field =>
      <TextField key={field.name} name={field.name} label={field.label} type={"type" in field ? field.type : "text"} required={!("optional" in field) && (!id || settings)} defaultValue={state.values?.[field.name] ?? profile?.[field.name] ?? ""} errors={state.fieldErrors?.[field.name]} />)}
    {!settings && <><TextField name="logo" label={id ? "Replacement logo (optional)" : "Brand logo"} type="file" accept="image/jpeg,image/png,image/webp" required={!id} hint="JPEG, PNG or WebP. Maximum 5 MB." />
      <TextField name="document" label={id ? "Replacement business document (optional)" : "Business document"} type="file" accept="application/pdf,image/jpeg,image/png,image/webp" required={!id} hint="PDF or image. Maximum 5 MB. Only authorised reviewers can access it." /></>}
    {id && !settings && <p className="text-sm text-ink-muted">Leave fields blank to keep their current values.</p>}
    {settings && <p className="text-sm text-ink-muted">Changing an approved logo is not available yet.</p>}
    <SubmitButton pendingLabel="Saving…">{settings ? "Save brand settings" : id ? "Resubmit application" : "Submit application"}</SubmitButton>
  </form>;
}

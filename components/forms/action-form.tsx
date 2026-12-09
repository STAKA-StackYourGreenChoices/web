"use client";
import { useActionState } from "react";
import { idle, type FormState } from "@/lib/form-state";
import { TextField } from "./text-field";
import { FormAlert } from "./form-alert";
import { SubmitButton } from "./submit-button";

export interface ActionField {
  name: string; label: string; type?: string; value?: string;
  autoComplete?: string; required?: boolean; hint?: string;
}
export function ActionForm({ action, fields, label, children }: {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  fields: ActionField[]; label: string; children?: React.ReactNode;
}) {
  const [state, submit] = useActionState(action, idle);
  return <form action={submit} className="flex max-w-xl flex-col gap-5">
    <FormAlert status={state.status} message={state.message} />
    {fields.map(field => <TextField key={field.name} name={field.name} label={field.label}
      type={field.type ?? "text"} autoComplete={field.autoComplete} required={field.required ?? true}
      defaultValue={field.type === "password" ? undefined : state.values?.[field.name] ?? field.value}
      errors={state.fieldErrors?.[field.name]} hint={field.hint} />)}
    {children}<SubmitButton pendingLabel="Saving…">{label}</SubmitButton>
  </form>;
}

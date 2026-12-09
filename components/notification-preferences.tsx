"use client";
import { useActionState } from "react";
import { savePreferences } from "@/app/(shopper)/notifications/actions";
import type { NotificationSettings } from "@/lib/types";
import { idle } from "@/lib/form-state";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
export function NotificationPreferences({ settings }: { settings: NotificationSettings }) {
  const [state, action] = useActionState(savePreferences, idle);
  return <form action={action} className="max-w-xl space-y-4"><FormAlert status={state.status} message={state.message} />
    {[["email", "Email notifications"], ["push", "Push notifications on registered devices"], ["brandClaims", "Brand claim summaries"]].map(([key, label]) => <label key={key} className="flex min-h-11 items-center gap-3"><input type="checkbox" name={key} defaultChecked={settings[key as keyof NotificationSettings]} className="size-5 accent-forest" />{label}</label>)}
    <p className="text-sm text-ink-muted">Email delivery requires a verified address. Push preferences apply to devices already registered with STAKA.</p><SubmitButton pendingLabel="Saving…">Save notification preferences</SubmitButton>
  </form>;
}

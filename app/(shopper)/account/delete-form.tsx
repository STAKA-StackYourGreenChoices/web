"use client";
import { useActionState, useEffect, useState, useTransition } from "react";
import { deleteAccount, deletionCode } from "./data-actions";
import { idle } from "@/lib/form-state";
import type { OtpState } from "@/lib/otp";
import { TextField } from "@/components/forms/text-field";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
export function DeleteForm({ hasPassword, hasPhone }: { hasPassword: boolean; hasPhone: boolean }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState(hasPassword ? "password" : "otp");
  const [otp, setOtp] = useState<OtpState>({ status: "idle" });
  const [now, setNow] = useState(0);
  const [sending, start] = useTransition();
  const [state, action, deleting] = useActionState(deleteAccount, idle);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const seconds = Math.max(0, Math.ceil(((otp.resendAt ?? 0) - now) / 1000));
  if (!open) return <Button variant="outline" className="text-rust" onClick={() => setOpen(true)}>Delete my account</Button>;
  return <div className="max-w-xl space-y-5 rounded-xl border border-rust/30 p-5">
    <h3 className="text-lg font-semibold">Delete your account permanently?</h3>
    <p>Your profile and sign-in details will be removed, sessions revoked and public shares stopped. Private files are scheduled for deletion. Some transaction and claim records remain; this cannot be undone.</p>
    {!hasPassword && !hasPhone ? <p>Add a verified phone or password before requesting deletion.</p> : <>
      {hasPassword && hasPhone && <fieldset className="flex gap-5"><legend className="mb-2">Confirm using</legend>
        <label className="flex min-h-11 items-center gap-2"><input type="radio" checked={mode === "password"} onChange={() => setMode("password")} disabled={deleting} />Password</label>
        <label className="flex min-h-11 items-center gap-2"><input type="radio" checked={mode === "otp"} onChange={() => setMode("otp")} disabled={deleting} />Phone code</label>
      </fieldset>}
      {mode === "otp" && <div className="space-y-3"><FormAlert status={otp.status} message={otp.message} /><Button variant="outline" disabled={sending || deleting || seconds > 0} onClick={() => start(async () => {
        const result = await deletionCode(); setNow(Date.now()); setOtp(previous => ({ ...previous, ...result }));
      })}>{seconds ? `Resend in ${seconds}s` : sending ? "Sending…" : "Send deletion code"}</Button></div>}
      <form action={action} className="space-y-5"><FormAlert status={state.status} message={state.message} />
        <input type="hidden" name="mode" value={mode} />
        {mode === "password" ? <TextField name="password" label="Current password" type="password" autoComplete="current-password" required /> : <>
          <input type="hidden" name="challengeId" value={otp.challengeId ?? ""} /><TextField name="code" label="Deletion code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required />
        </>}
        <TextField name="confirm" label="Type DELETE to confirm" autoComplete="off" pattern="DELETE" required />
        <SubmitButton disabled={mode === "otp" && !otp.challengeId} pendingLabel="Deleting account…" className="bg-rust text-white hover:bg-rust/90">Permanently delete account</SubmitButton>
      </form>
    </>}
    <Button variant="ghost" disabled={deleting} onClick={() => setOpen(false)}>Keep my account</Button>
  </div>;
}

"use client";
import { useState, useTransition } from "react";
import type { User } from "@/lib/types";
import type { FormState } from "@/lib/form-state";
import { OtpForm } from "@/components/forms/otp-form";
import { FormAlert } from "@/components/forms/form-alert";
import { Button } from "@/components/ui/button";
import { removePhone } from "./actions";
export function PhoneSettings({ me }: { me: User }) {
  const [state, setState] = useState<FormState>({ status: "idle" });
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();
  return <div className="space-y-4"><FormAlert status={state.status} message={state.message} />
    {me.phone && me.phoneVerified ? <><p>{me.phone} · Verified</p>
      {me.emailVerified && me.hasPassword ? <>
        {!confirm ? <Button variant="outline" onClick={() => setConfirm(true)}>Remove phone</Button> : <div className="space-y-3"><p>You will use your verified email and password to sign in instead.</p><Button disabled={pending} onClick={() => start(async () => { setState(await removePhone()); setConfirm(false); })}>Confirm removal</Button><Button variant="ghost" disabled={pending} onClick={() => setConfirm(false)}>Cancel</Button></div>}
      </> : <p className="text-sm text-ink-muted">Add and verify an email, then set a password before removing your phone.</p>}
    </> : <OtpForm mode="link" />}
  </div>;
}

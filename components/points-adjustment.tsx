"use client";
import { useActionState, useState } from "react";
import { adjustPoints } from "@/app/admin/users/actions";
import { idle } from "@/lib/form-state";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
export function PointsAdjustment({ userId, name }: { userId: string; name: string }) {
  const [requestId, setRequestId] = useState<string>();
  if (!requestId) return <Button variant="outline" onClick={() => setRequestId(crypto.randomUUID())}>Adjust points for {name}</Button>;
  return <AdjustmentForm key={requestId} userId={userId} name={name} requestId={requestId} close={() => setRequestId(undefined)} />;
}
function AdjustmentForm({ userId, name, requestId, close }: { userId: string; name: string; requestId: string; close: () => void }) {
  const [state, action, pending] = useActionState(adjustPoints.bind(null, userId), idle);
  return <form action={action} className="max-w-xl space-y-4 rounded-xl border border-line p-4"><FormAlert status={state.status} message={state.message} />
    <p className="font-medium">Adjust points for {name}</p><input type="hidden" name="requestId" value={requestId} />
    {state.status !== "success" && <><label className="block">Points to add or subtract<input name="amount" type="number" min={-100000} max={100000} step={1} required className="mt-2 block min-h-11 w-full rounded-lg border border-line bg-paper px-3" /></label><label className="block">Reason<textarea name="reason" minLength={3} maxLength={500} required className="mt-2 block min-h-24 w-full rounded-lg border border-line bg-paper p-3" /></label><p className="text-sm text-ink-muted">Check the amount before saving. Negative adjustments deduct points. If the request fails, retry the same amount and reason; this request cannot apply twice.</p><SubmitButton pendingLabel="Saving adjustment…">Confirm adjustment</SubmitButton></>}
    <Button variant="ghost" disabled={pending} onClick={close}>{state.status === "success" ? "Close" : "Cancel"}</Button>
  </form>;
}

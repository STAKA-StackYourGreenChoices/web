"use client";
import { useActionState, useState } from "react";
import { inviteMember, removeMember } from "@/app/brand/actions";
import { idle } from "@/lib/form-state";
import type { BrandMember } from "@/lib/types";
import { FormAlert } from "@/components/forms/form-alert";
import { TextField } from "@/components/forms/text-field";
import { SubmitButton } from "@/components/forms/submit-button";
import { Button } from "@/components/ui/button";
function RemoveMember({ brandId, member }: { brandId: string; member: BrandMember }) {
  const [confirm, setConfirm] = useState(false);
  const [state, action, pending] = useActionState(removeMember.bind(null, brandId, member.id), idle);
  return <div className="space-y-2"><FormAlert status={state.status} message={state.message} />{confirm ? <form action={action}><p>Remove {member.user.name} from this team?</p><SubmitButton pendingLabel="Removing…">Confirm removal</SubmitButton><Button variant="ghost" disabled={pending} onClick={() => setConfirm(false)}>Cancel</Button></form> : <Button variant="outline" onClick={() => setConfirm(true)}>Remove {member.user.name}</Button>}</div>;
}
export function BrandTeam({ brandId, members, owner }: { brandId: string; members: BrandMember[]; owner: boolean }) {
  const [state, action] = useActionState(inviteMember.bind(null, brandId), idle);
  const [kind, setKind] = useState("email");
  return <div className="space-y-8"><ul className="divide-y divide-line">{members.map(member => <li key={member.id} className="flex flex-wrap items-center justify-between gap-4 py-5"><div><p className="font-medium">{member.user.name}</p><p className="text-sm text-ink-muted">{member.role.toLowerCase()}</p></div>{owner && <RemoveMember brandId={brandId} member={member} />}</li>)}</ul>
    {owner && <section className="max-w-xl space-y-4"><h3 className="text-xl font-semibold">Invite a teammate</h3><p className="text-sm text-ink-muted">They must accept with a matching verified contact. The last active owner cannot be removed. Existing member roles cannot be changed here yet.</p>
      <form action={action} className="space-y-5"><FormAlert status={state.status} message={state.message} />
        {state.values?.invitePath && <div><label className="block text-sm font-medium" htmlFor="invite-link">Private invitation link</label><input id="invite-link" className="mt-2 min-h-11 w-full rounded-lg border border-line p-2" readOnly value={typeof window === "undefined" ? state.values.invitePath : `${window.location.origin}${state.values.invitePath}`} onFocus={event => event.target.select()} /></div>}
        <label className="block">Send invitation using<select name="kind" value={kind} onChange={event => setKind(event.target.value)} className="mt-2 block min-h-11 rounded-lg border border-line bg-paper px-3"><option value="email">Email</option><option value="phone">Phone</option></select></label>
        <TextField name="contact" label={kind === "email" ? "Teammate email" : "Teammate phone"} type={kind === "email" ? "email" : "tel"} required />
        <label className="block">Role<select name="role" className="mt-2 block min-h-11 rounded-lg border border-line bg-paper px-3"><option value="MEMBER">Member</option><option value="OWNER">Owner</option></select></label>
        <SubmitButton pendingLabel="Creating invitation…">Create invitation</SubmitButton>
      </form></section>}
  </div>;
}

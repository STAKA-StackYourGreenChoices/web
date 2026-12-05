"use client";
import { useActionState } from "react";
import { saveRule } from "@/app/admin/rewards/rules/actions";
import { idle } from "@/lib/form-state";
import type { RewardRule } from "@/lib/types";
import { FormAlert } from "@/components/forms/form-alert";
import { SubmitButton } from "@/components/forms/submit-button";
export function RewardRuleForm({ rule }: { rule: RewardRule }) {
  const [state, action] = useActionState(saveRule.bind(null, rule.key), idle);
  return <form action={action} className="space-y-4 border-b border-line py-6"><h2 className="text-xl font-semibold">{rule.key.toLowerCase().replaceAll("_", " ")}</h2><FormAlert status={state.status} message={state.message} />
    <div className="flex flex-wrap gap-5"><label className="space-y-2">Points per action<input name="points" type="number" min={0} max={10000} step={1} defaultValue={rule.points} required className="block min-h-11 w-36 rounded-lg border border-line bg-paper px-3" /></label><label className="space-y-2">Daily cap<input name="dailyCap" type="number" min={0} max={100000} step={1} defaultValue={rule.dailyCap} required className="block min-h-11 w-36 rounded-lg border border-line bg-paper px-3" /></label></div>
    {state.fieldErrors && <p role="alert">{Object.values(state.fieldErrors).flat().join(" ")}</p>}
    <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="enabled" defaultChecked={rule.enabled} className="size-5 accent-forest" />Enable this rule</label><SubmitButton pendingLabel="Saving…">Save rule</SubmitButton>
  </form>;
}

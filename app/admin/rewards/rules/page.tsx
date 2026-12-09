import { api } from "@/lib/api";
import { requireAdmin } from "@/lib/session";
import type { RewardRule } from "@/lib/types";
import { RewardRuleForm } from "@/components/reward-rule-form";
export const metadata = { title: "Reward rules" };
export default async function Page() {
  await requireAdmin();
  const rules = await api<RewardRule[]>("/admin/reward-rules");
  return <section className="space-y-5"><h1 className="text-3xl font-semibold">Reward rules</h1><p className="max-w-2xl text-ink-muted">Daily caps count positive rule earnings for each user and brand on the UTC day. Changes affect future eligible awards. Updates are audited.</p>{!rules.length ? <p>No reward rules configured.</p> : rules.map(rule => <RewardRuleForm key={rule.key} rule={rule} />)}</section>;
}

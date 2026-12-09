import { api } from "@/lib/api";
import type { PointsHistory } from "@/lib/types";
export const metadata = { title: "Points history" };
export default async function HistoryPage() {
  const history = await api<PointsHistory>("/me/points");
  return <section className="space-y-6"><h1 className="text-3xl font-semibold">Your points</h1><p className="text-2xl font-semibold tabular-nums">{history.balance} points</p><p className="max-w-2xl text-ink-muted">Credits expire after twelve months. Reversals and corrections can reduce your balance, including below zero. Points record eligible activity, not environmental savings.</p><h2 className="text-xl font-semibold">Recent history</h2><p className="text-sm text-ink-muted">Latest 100 entries. Download your account data for the complete ledger.</p>
    {!history.entries.length ? <p>No points activity yet. Verify a piece or your phone to start earning.</p> : <ol className="divide-y divide-line">{history.entries.map(entry => <li key={entry.id} className="flex flex-wrap justify-between gap-4 py-5"><div><p className="font-medium">{entry.reason || entry.ruleKey?.toLowerCase().replaceAll("_", " ") || "Points adjustment"}</p><time className="text-sm text-ink-muted" dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</time>{entry.reversedAt ? <p className="text-sm text-rust">Reversed</p> : entry.expiresAt && entry.remaining > 0 ? <p className="text-sm text-ink-muted">{entry.remaining} unspent points expire {new Date(entry.expiresAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</p> : null}</div><span className="font-semibold tabular-nums">{entry.amount > 0 ? "+" : ""}{entry.amount} points</span></li>)}</ol>}
  </section>;
}

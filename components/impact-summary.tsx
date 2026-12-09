import { api } from "@/lib/api";
import type { Impact } from "@/lib/types";
export async function ImpactSummary() {
  let impact: Impact;
  try { impact = await api<Impact>("/me/impact"); }
  catch { return <p role="status" className="my-6 text-sm text-ink-muted">Your activity totals are temporarily unavailable.</p>; }
  return <section className="my-8 space-y-3" aria-label="Wardrobe activity"><dl className="grid grid-cols-2 gap-5 rounded-xl border border-line p-5 sm:grid-cols-4">{[["Pieces", impact.cards], ["Verified pieces", impact.verified], ["Shared tags", impact.shares], ["Public views", impact.views]].map(([label, value]) => <div key={label}><dt className="text-sm text-ink-muted">{label}</dt><dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd></div>)}</dl><p className="text-sm text-ink-muted">These are activity counts, not estimated environmental savings.</p></section>;
}

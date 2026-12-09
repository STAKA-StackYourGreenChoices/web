import { api } from "@/lib/api";
import type { EventCount } from "@/lib/types";
export async function TagStats({ cardId }: { cardId: string }) {
  let stats: EventCount[];
  try { stats = await api<EventCount[]>(`/me/cards/${cardId}/stats`); }
  catch { return <p className="text-sm text-ink-muted">Tag statistics are temporarily unavailable.</p>; }
  return <section className="space-y-3 border-t border-line pt-5"><h2 className="text-lg font-semibold">Tag activity</h2>{!stats.length ? <p>No activity recorded yet.</p> : <ul className="space-y-2">{stats.map(row => <li key={`${row.type}:${row.channel}`} className="flex justify-between gap-3"><span>{row.type?.toLowerCase()} · {row.channel}</span><span className="tabular-nums">{row._count._all} events</span></li>)}</ul>}</section>;
}

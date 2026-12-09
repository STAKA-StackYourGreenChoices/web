import { api } from "@/lib/api";
import type { EventCount, TopProduct } from "@/lib/types";
function Counts({ title, rows, field }: { title: string; rows: EventCount[]; field: "type" | "channel" }) {
  const maximum = Math.max(1, ...rows.map(row => row._count._all));
  return <section className="space-y-4"><h3 className="text-xl font-semibold">{title}</h3>{!rows.length ? <p>No recorded events yet.</p> : <ul className="space-y-4">{rows.map(row => <li key={row[field]}><div className="flex justify-between gap-4"><span>{row[field]?.toLowerCase().replaceAll("_", " ")}</span><span className="tabular-nums">{row._count._all} events</span></div><div aria-hidden className="mt-2 h-2 rounded-full bg-wash"><div className="h-2 rounded-full bg-forest" style={{ width: `${row._count._all / maximum * 100}%` }} /></div></li>)}</ul>}</section>;
}
/** Shared server-rendered charts with text labels; no chart runtime required. */
export async function AnalyticsDashboard({ prefix }: { prefix: string }) {
  const [funnel, channels, products] = await Promise.all([
    api<EventCount[]>(`${prefix}/funnel`), api<EventCount[]>(`${prefix}/channels`), api<TopProduct[]>(`${prefix}/top-products`),
  ]);
  return <div className="space-y-10"><p className="text-ink-muted">Counts across retained history. Events are not unique people or proof of environmental savings.</p><div className="grid gap-10 md:grid-cols-2"><Counts title="Event funnel" rows={funnel} field="type" /><Counts title="Channels" rows={channels} field="channel" /></div><section className="space-y-4"><h3 className="text-xl font-semibold">Top products</h3>{!products.length ? <p>No product activity yet.</p> : <ol className="divide-y divide-line">{products.map(product => <li key={product.productId} className="flex justify-between gap-4 py-4"><span>{product.name}</span><span className="shrink-0 tabular-nums">{product.events} events</span></li>)}</ol>}</section></div>;
}

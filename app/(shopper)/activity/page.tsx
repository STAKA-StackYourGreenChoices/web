import Link from "next/link";
import { api } from "@/lib/api";
import type { ActivityEvent } from "@/lib/types";
export const metadata = { title: "Activity" };
export default async function ActivityPage() {
  const events = await api<ActivityEvent[]>("/me/activity");
  return <section className="space-y-6"><h1 className="text-3xl font-semibold">Your activity</h1><p className="text-ink-muted">Your latest 100 recorded events.</p>{!events.length ? <p>No activity yet. Scan a piece or share a verified tag to get started.</p> : <ol className="divide-y divide-line">{events.map(event => <li key={event.id} className="flex flex-wrap justify-between gap-3 py-4"><div><p className="font-medium">{event.type.toLowerCase().replaceAll("_", " ")}</p><p className="text-sm text-ink-muted">{event.channel} · {new Date(event.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p></div>{event.cardId && <Link href={`/tags/${event.cardId}`} className="inline-flex min-h-11 items-center underline">View tag</Link>}</li>)}</ol>}</section>;
}

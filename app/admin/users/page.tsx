import Link from "next/link";
import { api } from "@/lib/api";
import { requireAdmin } from "@/lib/session";
import type { User } from "@/lib/types";
import { PointsAdjustment } from "@/components/points-adjustment";
export const metadata = { title: "Users and points" };
export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requireAdmin();
  const query = await searchParams;
  const q = typeof query.q === "string" ? query.q.slice(0, 200) : "";
  const page = Math.max(1, Math.min(100000, Number.parseInt(query.page ?? "1", 10) || 1));
  const users = await api<User[]>(`/users?${new URLSearchParams({ search: q, page: String(page), limit: "20" })}`);
  const link = (number: number) => `/admin/users?${new URLSearchParams({ q, page: String(number) })}`;
  return <section className="space-y-6"><h1 className="text-3xl font-semibold">Users and points</h1><form className="flex max-w-xl flex-wrap items-end gap-3"><label className="flex-1">Search name, email or phone<input name="q" defaultValue={q} className="mt-2 block min-h-11 w-full rounded-lg border border-line bg-paper px-3" /></label><button className="min-h-11 rounded-lg bg-forest px-4 text-paper">Search</button></form>
    <p className="text-sm text-ink-muted">User balance lookup is not available here yet. Adjustments are audited and checked against the user’s actual balance.</p>
    {!users.length ? <p>No users match this search.</p> : <ul className="divide-y divide-line">{users.map(user => <li key={user.id} className="space-y-4 py-5"><div><h2 className="text-lg font-semibold">{user.name}</h2><p className="break-all text-sm text-ink-muted">{user.email ?? user.phone ?? "No contact details"}</p></div><PointsAdjustment userId={user.id} name={user.name} /></li>)}</ul>}
    <nav aria-label="User pages" className="flex gap-5">{page > 1 && <Link className="inline-flex min-h-11 items-center underline" href={link(page - 1)}>Previous page</Link>}{users.length === 20 && <Link className="inline-flex min-h-11 items-center underline" href={link(page + 1)}>Next page</Link>}</nav>
  </section>;
}

import Link from "next/link";
import { api } from "@/lib/api";
import type { BrandApplication } from "@/lib/types";
export const metadata = { title: "Brand applications" };
export default async function BrandsPage() {
  const brands = await api<BrandApplication[]>("/admin/brand-applications");
  return <div className="space-y-8"><h1 className="text-3xl font-semibold">Brand applications and brands</h1><p className="text-ink-muted">Review applications and manage brand access. This list includes up to 100 brands.</p>
    {[{ title: "Applications", rows: brands.filter(brand => ["PENDING", "REJECTED"].includes(brand.status)) }, { title: "Brands", rows: brands.filter(brand => ["ACTIVE", "SUSPENDED"].includes(brand.status)) }].map(group => <section key={group.title} className="space-y-4"><h2 className="text-2xl font-semibold">{group.title}</h2>{!group.rows.length ? <p>No {group.title.toLowerCase()} to show.</p> : <ul className="divide-y divide-line">{group.rows.map(brand => <li key={brand.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><Link href={`/admin/brands/${brand.id}`} className="inline-flex min-h-11 items-center font-medium text-indigo underline">{brand.name}</Link><p className="text-sm text-ink-muted">{brand.status.toLowerCase()}</p></div><p>{brand.reviewReason}</p></li>)}</ul>}</section>)}
  </div>;
}

"use client";
import { useRouter } from "next/navigation";
import type { BrandMembership } from "@/lib/types";
export function BrandSwitcher({ brands, selected }: { brands: BrandMembership[]; selected: string }) {
  const router = useRouter();
  if (brands.length < 2) return null;
  return <label className="flex flex-col gap-2 text-sm font-medium">Switch brand
    <select aria-label="Switch brand" className="min-h-11 max-w-full rounded-lg border border-line bg-paper px-3 text-ink" value={selected} onChange={event => router.push(`/brand/${encodeURIComponent(event.target.value)}`)}>
      {brands.map(brand => <option key={brand.id} value={brand.id}>{brand.name}{brand.status === "ACTIVE" ? "" : ` (${brand.status.toLowerCase()})`}</option>)}
    </select>
  </label>;
}

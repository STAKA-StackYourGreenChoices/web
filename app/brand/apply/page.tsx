import Link from "next/link";
import { BrandApplicationForm } from "@/components/brand-application-form";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import type { Brand } from "@/lib/types";
export default async function ApplyPage() {
  await requireSession();
  const brands = await api<Brand[]>("/brands");
  return <main id="main" className="mx-auto w-full max-w-3xl space-y-8 px-5 py-10"><Link className="inline-flex min-h-11 items-center underline" href="/brand/status">My applications</Link><h1 className="text-3xl font-semibold">Apply for a brand account</h1>
    <details className="rounded-xl border border-line p-4"><summary className="min-h-11 cursor-pointer font-medium">My brand is already on STAKA</summary><label className="block space-y-2">Find your brand<select className="mt-2 block min-h-11 w-full rounded-lg border border-line bg-paper p-2" defaultValue=""><option value="">Select a brand</option>{brands.map(brand => <option key={brand.id} value={brand.id}>{brand.name}</option>)}</select></label><p className="mt-3 text-sm text-ink-muted">Ask an existing owner to invite you. Self-service claiming of existing brands is not available yet; don’t submit a duplicate application.</p></details>
    <BrandApplicationForm /></main>;
}

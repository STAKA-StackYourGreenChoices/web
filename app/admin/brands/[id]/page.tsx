import Link from "next/link";
import { notFound } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { BrandProfile } from "@/lib/types";
import { BrandReview } from "@/components/brand-review";
export default async function BrandDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let brand: BrandProfile;
  try { brand = await api<BrandProfile>(`/admin/brand-applications/${encodeURIComponent(id)}`); }
  catch (error) { if (error instanceof ApiError && error.status === 404) notFound(); throw error; }
  return <div className="space-y-6"><Link href="/admin/brands" className="inline-flex min-h-11 items-center underline">All applications</Link><h1 className="text-3xl font-semibold">{brand.name}</h1><p>Status: {brand.status.toLowerCase()}</p><p>{brand.description}</p><dl className="space-y-3"><div><dt className="font-medium">Contact</dt><dd>{brand.contactName} · {brand.contactEmail} {brand.contactPhone}</dd></div><div><dt className="font-medium">Website</dt><dd>{brand.websiteUrl || "Not provided"}</dd></div></dl><p>{brand.reviewReason}</p>
    <div className="flex flex-wrap gap-4">{["document", "logo"].map(kind => <a key={kind} href={`/admin/brands/${id}/files/${kind}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline">View {kind}</a>)}</div>
    <BrandReview id={id} status={brand.status} />
  </div>;
}

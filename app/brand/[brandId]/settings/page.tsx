import { activeBrand } from "@/lib/brand-access";
import { api } from "@/lib/api";
import type { BrandProfile } from "@/lib/types";
import { BrandApplicationForm } from "@/components/brand-application-form";
export default async function Page({ params }: { params: Promise<{ brandId: string }> }) {
  const { brandId } = await params;
  await activeBrand(brandId, true);
  const profile = await api<BrandProfile>(`/brand/${brandId}`);
  return <section className="space-y-6"><h2 className="text-2xl font-semibold">Brand settings</h2><BrandApplicationForm id={brandId} settings profile={profile} /></section>;
}

import { activeBrand } from "@/lib/brand-access";
import { api } from "@/lib/api";
import type { BrandMember } from "@/lib/types";
import { BrandTeam } from "@/components/brand-team";
export default async function Page({ params }: { params: Promise<{ brandId: string }> }) {
  const { brandId } = await params;
  const { membership } = await activeBrand(brandId);
  const members = await api<BrandMember[]>(`/brand/${brandId}/members`);
  return <section className="space-y-5"><h2 className="text-2xl font-semibold">Team</h2><BrandTeam brandId={brandId} members={members} owner={membership.role === "OWNER"} /></section>;
}

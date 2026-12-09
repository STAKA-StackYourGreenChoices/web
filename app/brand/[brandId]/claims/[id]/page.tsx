import type { Metadata } from "next";
import { ClaimDetailView } from "@/components/claims/claim-detail";

export const metadata: Metadata = { title: "Review claim" };

export default async function BrandClaimPage({ params }: PageProps<"/brand/[brandId]/claims/[id]">) {
  const { brandId, id } = await params;
  return <ClaimDetailView scope={{ kind: "brand", brandId }} id={id} />;
}

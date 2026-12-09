import type { Metadata } from "next";
import { ClaimsList } from "@/components/claims/claims-list";

export const metadata: Metadata = { title: "Claims" };

export default async function BrandClaimsPage({ params, searchParams }: PageProps<"/brand/[brandId]/claims">) {
  const { brandId } = await params;
  return (
    <ClaimsList
      scope={{ kind: "brand", brandId }}
      params={await searchParams}
      title="Claims"
      description="Shoppers who bought your pieces send receipts here. Approving one makes them the verified owner; oldest first."
    />
  );
}

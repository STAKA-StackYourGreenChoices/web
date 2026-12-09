import type { Metadata } from "next";
import { ClaimsList } from "@/components/claims/claims-list";

export const metadata: Metadata = { title: "Ownership claims" };

export default async function AdminClaimsPage({ searchParams }: PageProps<"/admin/claims">) {
  return (
    <ClaimsList
      scope={{ kind: "admin" }}
      params={await searchParams}
      title="Ownership claims"
      description="Brands check their shoppers' receipts now. Every claim is listed here read-only; open one to overrule its outcome."
    />
  );
}

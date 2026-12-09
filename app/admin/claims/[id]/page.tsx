import type { Metadata } from "next";
import { ClaimDetailView } from "@/components/claims/claim-detail";

export const metadata: Metadata = { title: "Claim" };

export default async function AdminClaimPage({ params }: PageProps<"/admin/claims/[id]">) {
  const { id } = await params;
  return <ClaimDetailView scope={{ kind: "admin" }} id={id} />;
}

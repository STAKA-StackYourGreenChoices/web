import type { Metadata } from "next";
import { ImportFlow } from "@/components/catalog/import-flow";
import { PageHeader } from "@/components/page-header";
import { activeBrand } from "@/lib/brand-access";

export const metadata: Metadata = { title: "Import products" };

export default async function BrandImportPage({ params }: PageProps<"/brand/[brandId]/import">) {
  const { brandId } = await params;
  const { membership: brand } = await activeBrand(brandId);
  return (
    <>
      <PageHeader
        title="Import products"
        description={`Add or update many products at once from a CSV. Every row's brandName must be ${brand.name}. Rows with the same style_code become one product with a size or colour per row.`}
      />
      <ImportFlow target={{ kind: "brand", brandId }} />
    </>
  );
}

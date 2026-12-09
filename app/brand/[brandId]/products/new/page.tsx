import type { Metadata } from "next";
import { BackLink } from "@/components/back-link";
import { ProductForm } from "@/components/catalog/product-form";
import { PageHeader } from "@/components/page-header";
import { activeBrand } from "@/lib/brand-access";

export const metadata: Metadata = { title: "Add product" };

export default async function NewBrandProductPage({ params }: PageProps<"/brand/[brandId]/products/new">) {
  const { brandId } = await params;
  const { membership: brand } = await activeBrand(brandId);
  return (
    <>
      <PageHeader
        back={<BackLink href={`/brand/${brandId}/products`}>Products</BackLink>}
        title="Add product"
        description="Shoppers find it by scanning the barcode of any of its sizes."
      />
      <ProductForm target={{ kind: "brand", brandId }} brandName={brand.name} />
    </>
  );
}

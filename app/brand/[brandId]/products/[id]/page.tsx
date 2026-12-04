import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/back-link";
import { CertificateUpload } from "@/components/catalog/certificate-upload";
import { DeleteBrandProduct } from "@/components/catalog/delete-brand-product";
import { ProductForm } from "@/components/catalog/product-form";
import { PageHeader } from "@/components/page-header";
import { api, ApiError } from "@/lib/api";
import { activeBrand } from "@/lib/brand-access";
import { formatDate } from "@/lib/format";
import type { Product } from "@/lib/types";

export const metadata: Metadata = { title: "Edit product" };

export default async function BrandProductPage({ params }: PageProps<"/brand/[brandId]/products/[id]">) {
  const { brandId, id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { membership: brand } = await activeBrand(brandId);
  const product = await api<Product>(`/brand/${brandId}/products/${id}`).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const info = product.sustainabilityInfo;

  return (
    <>
      <PageHeader
        back={<BackLink href={`/brand/${brandId}/products`}>Products</BackLink>}
        title={product.name}
        description={`Last updated ${formatDate(product.updatedAt)}.${product.hidden ? " Hidden by STAKA: scans and search don't find it." : ""}`}
        actions={<DeleteBrandProduct brandId={brandId} productId={product.id} productName={product.name} />}
      />
      {info?.verified && (
        <div className="mt-8">
          <CertificateUpload
            brandId={brandId}
            productId={product.id}
            certifierName={info.certifierName}
            hasCertificate={Boolean(info.hasCertificate)}
          />
        </div>
      )}
      <ProductForm target={{ kind: "brand", brandId }} brandName={brand.name} product={product} />
    </>
  );
}

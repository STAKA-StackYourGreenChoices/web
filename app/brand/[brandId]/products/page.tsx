import type { Metadata } from "next";
import Link from "next/link";
import { FileUp, Plus } from "lucide-react";
import { ProductsList } from "@/components/catalog/products-list";
import { Button } from "@/components/ui/button";
import { activeBrand } from "@/lib/brand-access";

export const metadata: Metadata = { title: "Products" };

export default async function BrandProductsPage({ params, searchParams }: PageProps<"/brand/[brandId]/products">) {
  const { brandId } = await params;
  const { membership: brand } = await activeBrand(brandId);
  const actions = (
    <>
      <Button asChild variant="outline">
        <Link href={`/brand/${brandId}/import`}>
          <FileUp aria-hidden />
          Import CSV
        </Link>
      </Button>
      <Button asChild>
        <Link href={`/brand/${brandId}/products/new`}>
          <Plus aria-hidden />
          Add product
        </Link>
      </Button>
    </>
  );
  return (
    <ProductsList
      target={{ kind: "brand", brandId }}
      params={await searchParams}
      title="Products"
      description={`Everything shoppers can scan from ${brand.name}. A tag shows exactly what's recorded here.`}
      actions={actions}
      empty={actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    />
  );
}

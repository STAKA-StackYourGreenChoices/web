import type { Metadata } from "next";
import { ProductsList } from "@/components/catalog/products-list";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <ProductsList
      target={{ kind: "admin" }}
      params={await searchParams}
      title="Products"
      description="Every brand's catalog, read-only: brands add and edit their own products. Open one to hide it if it breaks the rules."
    />
  );
}

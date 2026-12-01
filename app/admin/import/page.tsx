import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { ImportFlow } from "@/components/catalog/import-flow";

export const metadata: Metadata = { title: "Import products" };

export default function ImportPage() {
  return (
    <>
      <PageHeader
        title="Import products"
        description="Add or update many products at once from a spreadsheet saved as CSV. Rows that share a style_code become one product with a size or colour per row (size, colour and category columns); rows without one are matched on barcode."
      />
      <ImportFlow target={{ kind: "admin" }} />
    </>
  );
}

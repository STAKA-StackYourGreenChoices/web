import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EyeOff } from "lucide-react";
import { BackLink } from "@/components/back-link";
import { HangTag } from "@/components/hang-tag";
import { PageHeader } from "@/components/page-header";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_LABELS, variantLabel } from "@/lib/catalog";
import { displayGtin, formatDate } from "@/lib/format";
import type { Product } from "@/lib/types";
import { HideProduct } from "./hide-product";

export const metadata: Metadata = { title: "Product" };

/** Read-only for STAKA: brands edit their products; admins can hide one. */
export default async function AdminProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const product = await api<Product>(`/products/${id}`).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  });
  const info = product.sustainabilityInfo;

  return (
    <>
      <PageHeader
        back={<BackLink href="/admin/products">Products</BackLink>}
        title={product.name}
        description={`${product.brand.name}. Last updated ${formatDate(product.updatedAt)}.`}
        actions={<HideProduct productId={product.id} hidden={Boolean(product.hidden)} />}
      />
      {product.hidden && (
        <p role="status" className="mt-6 flex items-center gap-2 rounded-lg border border-rust/30 bg-rust/5 px-4 py-3 text-sm">
          <EyeOff className="size-4 text-rust" aria-hidden />
          Hidden: scans and search don&apos;t find it. Shoppers who already have it keep their tags.
        </p>
      )}
      <div className="mt-8 grid gap-10 md:grid-cols-[320px_minmax(0,1fr)]">
        <HangTag product={product} size="lg" />
        <div className="flex flex-col gap-6">
          <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-ink-muted">Category</dt>
            <dd>{product.category ? CATEGORY_LABELS[product.category] : "Not set"}</dd>
            <dt className="text-ink-muted">Style code</dt>
            <dd>{product.styleCode ?? "Not set"}</dd>
            <dt className="text-ink-muted">Figures</dt>
            <dd>
              {!info
                ? "None shared"
                : info.verified
                  ? `Verified by ${info.certifierName ?? "a third party"}${info.hasCertificate ? " (certificate on file)" : ""}`
                  : "Stated by the brand"}
              {info?.hasCertificate && (
                <>
                  {" "}
                  <a href={`/admin/products/${product.id}/certificate`} target="_blank" rel="noopener" className="font-medium text-indigo underline underline-offset-4">
                    Open certificate
                  </a>
                </>
              )}
            </dd>
          </dl>
          <section aria-labelledby="variants-title">
            <h2 id="variants-title" className="text-lg font-semibold">Sizes and colours</h2>
            <ul className="mt-3 divide-y rounded-xl border bg-card text-sm">
              {product.variants.map((variant) => (
                <li key={variant.id} className="flex flex-wrap justify-between gap-2 px-4 py-3">
                  <span className="font-medium">{variantLabel(variant) ?? "One size"}</span>
                  <span className="tabular text-ink-muted">
                    {displayGtin(variant.gtin)} · {variant.sku}
                    {variant.aliases.length > 0 && ` · also ${variant.aliases.map((a) => a.code).join(", ")}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

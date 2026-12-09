/**
 * Where catalog writes go: the STAKA admin area (v1) or a brand's portal.
 * Components take one of these so the same form and import flow serve both.
 */
export type CatalogTarget = { kind: "admin" } | { kind: "brand"; brandId: string };

export function productsApiPath(target: CatalogTarget): string {
  return target.kind === "admin" ? "/products" : `/brand/${target.brandId}/products`;
}

export function productsPagePath(target: CatalogTarget): string {
  return target.kind === "admin" ? "/admin/products" : `/brand/${target.brandId}/products`;
}

export function importTemplatePath(target: CatalogTarget): string {
  return target.kind === "admin" ? "/admin/import/template" : `/brand/${target.brandId}/import/template`;
}

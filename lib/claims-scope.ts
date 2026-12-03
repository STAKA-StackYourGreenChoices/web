/** Whose claims a page shows: every claim (STAKA admins) or one brand's queue. */
export type ClaimScope = { kind: "admin" } | { kind: "brand"; brandId: string };

export const claimsPagePath = (scope: ClaimScope) =>
  scope.kind === "admin" ? "/admin/claims" : `/brand/${scope.brandId}/claims`;

export const claimsApiPath = (scope: ClaimScope) =>
  scope.kind === "admin" ? "/claims" : `/brand/${scope.brandId}/claims`;

export const decidedByLabel = (decidedBy: string | undefined, brandName: string) =>
  decidedBy === "BRAND" ? brandName : decidedBy === "ADMIN" ? "STAKA" : decidedBy === "SYSTEM" ? "Order match" : undefined;

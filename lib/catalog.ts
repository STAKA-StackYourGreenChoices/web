import type { ProductCategory, ProductVariant } from "./types";

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  TOPS: "Tops",
  BOTTOMS: "Bottoms",
  DRESSES: "Dresses",
  OUTERWEAR: "Outerwear",
  KNITWEAR: "Knitwear",
  ACTIVEWEAR: "Activewear",
  INNERWEAR: "Innerwear",
  FOOTWEAR: "Footwear",
  BAGS: "Bags",
  ACCESSORIES: "Accessories",
  OTHER: "Other",
};

export const CATEGORIES = Object.keys(CATEGORY_LABELS) as ProductCategory[];

/** "M · Forest green", "M", "Forest green", or undefined when neither is set. */
export function variantLabel(variant?: Pick<ProductVariant, "size" | "colour">): string | undefined {
  if (!variant) return undefined;
  const parts = [variant.size && `Size ${variant.size}`, variant.colour].filter(Boolean);
  return parts.length ? parts.join(" · ") : undefined;
}

/** A variant row as the product form edits it. */
export interface VariantDraft {
  /** Kept variants carry their id so cards scanned from them survive. */
  id?: string;
  gtin: string;
  sku: string;
  size: string;
  colour: string;
  /** Other shops' codes, comma separated in the form. */
  aliases: string;
}

export function draftFromVariant(variant: ProductVariant): VariantDraft {
  return {
    id: variant.id,
    gtin: variant.gtin.replace(/^0/, ""),
    sku: variant.sku,
    size: variant.size ?? "",
    colour: variant.colour ?? "",
    aliases: variant.aliases.map((alias) => alias.code).join(", "),
  };
}

export const emptyVariant = (): VariantDraft => ({ gtin: "", sku: "", size: "", colour: "", aliases: "" });

const GTIN = /^\d{8}$|^\d{12,14}$/;

export interface VariantPayload {
  id?: string;
  gtin: string;
  sku: string;
  size?: string;
  colour?: string;
  aliases: string[];
}

/**
 * Checks the variants table before it goes to the API. Errors are keyed the
 * way the API names fields (`variants.1.sku`), so one map serves both.
 */
export function checkVariants(rows: VariantDraft[]): {
  variants: VariantPayload[];
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  if (rows.length === 0) errors["variants"] = "Add at least one size or colour";
  const seen = new Map<string, string>();
  const variants = rows.map((row, index) => {
    const at = (field: string) => `variants.${index}.${field}`;
    const gtin = row.gtin.replace(/\s/g, "");
    const sku = row.sku.trim();
    if (!GTIN.test(gtin)) errors[at("gtin")] = "Enter the 8, 12, 13 or 14 digits under the barcode";
    if (!sku) errors[at("sku")] = "Enter the SKU";
    else if (sku.length > 64) errors[at("sku")] = "Use 64 characters or fewer";
    const aliases = [...new Set(row.aliases.split(",").map((a) => a.trim()).filter(Boolean))];
    for (const [key, code] of [[at("gtin"), gtin.padStart(14, "0")], [at("sku"), sku.toLowerCase()]] as const) {
      if (!code || errors[key]) continue;
      const other = seen.get(code);
      if (other) errors[key] = `Also used on row ${Number(other.split(".")[1]) + 1}`;
      else seen.set(code, key);
    }
    aliases.forEach((alias) => {
      if (alias.length > 64) errors[at("aliases")] = "Each shop code must be 64 characters or fewer";
      if (seen.has(alias.toLowerCase())) errors[at("aliases")] = `${alias} is already used in this product`;
      seen.set(alias.toLowerCase(), at("aliases"));
    });
    return {
      id: row.id,
      gtin,
      sku,
      size: row.size.trim() || undefined,
      colour: row.colour.trim() || undefined,
      aliases,
    };
  });
  return { variants, errors };
}

/** `variants.2.aliases.0` → `variants.2.aliases`: the form shows one message per cell. */
export function cellKey(field: string): string {
  return field.split(".").slice(0, 3).join(".");
}

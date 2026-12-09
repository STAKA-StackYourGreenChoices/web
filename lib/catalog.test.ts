import { describe, expect, it } from "vitest";
import { cellKey, checkVariants, draftFromVariant, emptyVariant, variantLabel } from "./catalog";

describe("variantLabel", () => {
  it("joins size and colour", () => {
    expect(variantLabel({ size: "M", colour: "Forest green" })).toBe("Size M · Forest green");
    expect(variantLabel({ colour: "Indigo" })).toBe("Indigo");
    expect(variantLabel({})).toBeUndefined();
  });
});

describe("checkVariants", () => {
  it("turns rows into the API shape", () => {
    const { variants, errors } = checkVariants([
      { ...emptyVariant(), gtin: "0614141000418", sku: " TEE-S ", size: "S", aliases: "MYN-1, AJIO-2, MYN-1" },
    ]);
    expect(errors).toEqual({});
    expect(variants).toEqual([
      { id: undefined, gtin: "0614141000418", sku: "TEE-S", size: "S", colour: undefined, aliases: ["MYN-1", "AJIO-2"] },
    ]);
  });

  it("names the row and cell for each problem", () => {
    const { errors } = checkVariants([
      { ...emptyVariant(), gtin: "0614141000418", sku: "A" },
      { ...emptyVariant(), gtin: "614141000418", sku: "a" },
      { ...emptyVariant(), gtin: "12", sku: "" },
    ]);
    expect(errors).toEqual({
      "variants.1.gtin": "Also used on row 1",
      "variants.1.sku": "Also used on row 1",
      "variants.2.gtin": "Enter the 8, 12, 13 or 14 digits under the barcode",
      "variants.2.sku": "Enter the SKU",
    });
  });

  it("needs at least one row", () => {
    expect(checkVariants([]).errors).toEqual({ variants: "Add at least one size or colour" });
  });
});

describe("helpers", () => {
  it("shows the 13-digit barcode and comma-separated shop codes", () => {
    expect(
      draftFromVariant({
        id: "v1",
        gtin: "00614141000418",
        sku: "S",
        isPrimary: true,
        aliases: [{ id: "a", code: "X1" }, { id: "b", code: "X2" }],
      }),
    ).toMatchObject({ gtin: "0614141000418", aliases: "X1, X2" });
    expect(cellKey("variants.2.aliases.0")).toBe("variants.2.aliases");
  });
});

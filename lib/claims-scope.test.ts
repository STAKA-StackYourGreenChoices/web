import { describe, expect, it } from "vitest";
import { claimsApiPath, claimsPagePath, decidedByLabel } from "./claims-scope";

describe("claim scopes", () => {
  it("points admins and brands at their own queues", () => {
    expect(claimsApiPath({ kind: "admin" })).toBe("/claims");
    expect(claimsPagePath({ kind: "brand", brandId: "b1" })).toBe("/brand/b1/claims");
    expect(claimsApiPath({ kind: "brand", brandId: "b1" })).toBe("/brand/b1/claims");
  });

  it("names who decided", () => {
    expect(decidedByLabel("BRAND", "Terra")).toBe("Terra");
    expect(decidedByLabel("ADMIN", "Terra")).toBe("STAKA");
    expect(decidedByLabel(undefined, "Terra")).toBeUndefined();
  });
});

import { expect, it } from "vitest";
import { safeNext } from "./safe-next";
it("preserves local invitation paths but rejects external redirects", () => {
  expect(safeNext("/brand/invite?token=abc")).toBe("/brand/invite?token=abc");
  for (const path of ["//evil.example", "/\\evil.example", "https://evil.example", undefined]) expect(safeNext(path)).toBe("/wardrobe");
});

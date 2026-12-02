import { expect, it } from "vitest";
import { navFor } from "./nav";
it("only offers active memberships and keeps admin navigation separate", () => {
  expect(navFor("USER", [{ id: "s", name: "Suspended", status: "SUSPENDED", role: "OWNER" }]).some(item => item.label === "Brand")).toBe(false);
  expect(navFor("ADMIN", [{ id: "a", name: "Active", status: "ACTIVE", role: "MEMBER" }])).toEqual(expect.arrayContaining([{ href: "/brand/a", label: "Brand" }, { href: "/admin", label: "Admin" }]));
});

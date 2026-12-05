import type { NavItem } from "@/components/nav-links";
import type { Role, BrandMembership } from "./types";

/**
 * The one main menu. Admins see the same links everywhere, so moving between
 * their wardrobe and the catalog never changes the bar under them.
 */
export function navFor(role: Role, brands: BrandMembership[] = []): NavItem[] {
  const items: NavItem[] = [
    { href: "/wardrobe", label: "Wardrobe" },
    { href: "/scan", label: "Scan" },
    { href: "/rewards", label: "Rewards" },
  ];
  const active = brands.find(brand => brand.status === "ACTIVE");
  if (active) items.push({ href: `/brand/${active.id}`, label: "Brand" });
  if (role === "ADMIN") items.push({ href: "/admin", label: "Admin" });
  return items;
}

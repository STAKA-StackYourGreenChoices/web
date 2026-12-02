import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { api } from "./api";
import { requireSession } from "./session";
import type { User } from "./types";
export const currentUser = cache(async () => { await requireSession(); return api<User>("/auth/me"); });
export async function brandAccess(id: string, owner = false) {
  const me = await currentUser();
  const membership = me.brands?.find(brand => brand.id === id);
  if (!membership || (owner && membership.role !== "OWNER")) notFound();
  return { me, membership };
}
export async function activeBrand(id: string, owner = false) {
  const access = await brandAccess(id, owner);
  if (access.membership.status !== "ACTIVE") redirect("/brand/status");
  return access;
}

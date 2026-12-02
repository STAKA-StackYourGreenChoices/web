import "server-only";
import { api, ApiError } from "./api";
import type { PublicWardrobe } from "./types";

/** The public wardrobe for a link, or null when it isn't shared (any more). */
export async function loadPublicWardrobe(slug: string): Promise<PublicWardrobe | null> {
  try {
    return await api<PublicWardrobe>(`/public/wardrobes/${encodeURIComponent(slug)}`, { token: null });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export const pieces = (count: number) => `${count} verified ${count === 1 ? "piece" : "pieces"}`;

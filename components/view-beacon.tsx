"use client";
import { useEffect } from "react";
/** T3's public wardrobe page can mount this once its API accepts wardrobe slugs. */
export function ViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    if (navigator.doNotTrack === "1") return;
    void fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "tag", slug }), keepalive: true }).catch(() => undefined);
  }, [slug]);
  return null;
}

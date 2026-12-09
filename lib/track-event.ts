export function trackShare(cardId: string, channel: string) {
  void fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cardId, type: "SHARE_CLICKED", channel }), keepalive: true }).catch(() => undefined);
}

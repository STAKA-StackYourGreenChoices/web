/**
 * Share links carry `?ch=<channel>` so views can be credited to where the
 * link was posted. The ids match the API's GET /public/share-channels.
 */
export type ShareChannel =
  | "whatsapp"
  | "instagram"
  | "facebook"
  | "x"
  | "linkedin"
  | "telegram"
  | "email"
  | "qr"
  | "embed"
  | "copy"
  | "native";

export function withChannel(url: string, channel: ShareChannel): string {
  if (!url) return url;
  const parsed = new URL(url);
  parsed.searchParams.set("ch", channel);
  return parsed.toString();
}

export interface ShareNetwork {
  name: string;
  channel: ShareChannel;
  href: string;
}

/** Share buttons for a public link, each tagged with its channel. */
export function shareNetworks(url: string, text: string): ShareNetwork[] {
  const link = (channel: ShareChannel) => encodeURIComponent(withChannel(url, channel));
  const message = encodeURIComponent(text);
  return [
    { name: "WhatsApp", channel: "whatsapp", href: `https://wa.me/?text=${message}%20${link("whatsapp")}` },
    { name: "X", channel: "x", href: `https://x.com/intent/post?text=${message}&url=${link("x")}` },
    { name: "Facebook", channel: "facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${link("facebook")}` },
    { name: "LinkedIn", channel: "linkedin", href: `https://www.linkedin.com/sharing/share-offsite/?url=${link("linkedin")}` },
    { name: "Telegram", channel: "telegram", href: `https://t.me/share/url?url=${link("telegram")}&text=${message}` },
    { name: "Email", channel: "email", href: `mailto:?subject=${message}&body=${link("email")}` },
  ];
}

/** HTML to paste into a blog or shop page. */
export function embedCode(origin: string, kind: "t" | "w", slug: string, title: string): string {
  const height = kind === "t" ? 560 : 640;
  const src = withChannel(`${origin}/embed/${kind}/${slug}`, "embed");
  const safeTitle = title.replace(/[<>"&]/g, "");
  return `<iframe src="${src}" width="360" height="${height}" style="border:0;max-width:100%" loading="lazy" title="${safeTitle}"></iframe>`;
}

import { isIP } from "node:net";

/** Enable only behind an ingress that overwrites this header and blocks direct access. */
export function forwardedClientIp(headers: Pick<Headers, "get">): string | undefined {
  const trustedHeader = process.env.CLIENT_IP_HEADER?.toLowerCase();
  if (!trustedHeader) return undefined;
  const value = headers.get(trustedHeader)?.trim();
  return value && isIP(value) ? value : undefined;
}

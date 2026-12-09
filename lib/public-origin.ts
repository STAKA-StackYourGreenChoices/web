import "server-only";
import { headers } from "next/headers";

/** The address people open links on; WEB_APP_URL wins over the request's host. */
export async function publicOrigin(): Promise<string> {
  const fromEnv = process.env.WEB_APP_URL?.replace(/\/+$/, "");
  if (fromEnv) return fromEnv;
  const requestHeaders = await headers();
  return `${requestHeaders.get("x-forwarded-proto") ?? "http"}://${requestHeaders.get("host")}`;
}

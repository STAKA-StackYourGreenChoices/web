import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
const eventSchema = z.union([
  z.object({ slug: z.string().min(1).max(128), kind: z.literal("tag").default("tag") }).strict(),
  z.object({ cardId: z.uuid(), type: z.enum(["SCAN", "SHARE_CLICKED"]), channel: z.string().max(40).default("direct") }).strict(),
]);
export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const origin = request.headers.get("origin");
  const expected = new URL(process.env.WEB_APP_URL ?? request.url).origin;
  if (origin !== expected) return NextResponse.json({ message: "Invalid origin" }, { status: 403, headers });
  if (Number(request.headers.get("content-length")) > 2048) return new Response(null, { status: 413, headers });
  let body: unknown;
  try { const text = await request.text(); if (text.length > 2048) return new Response(null, { status: 413, headers }); body = JSON.parse(text); }
  catch { return new Response(null, { status: 400, headers }); }
  const parsed = eventSchema.safeParse(body);
  if (!parsed.success) return new Response(null, { status: 400, headers });
  try {
    const event = parsed.data;
    if ("slug" in event) await api("/public/events", { method: "POST", json: { slug: event.slug } });
    else {
      if (!await getAccessToken()) return new Response(null, { status: 401, headers });
      await api("/events", { method: "POST", json: { cardId: event.cardId, type: event.type === "SHARE_CLICKED" ? "SHARED" : "SCAN", channel: ["direct", "whatsapp", "instagram", "facebook"].includes(event.channel) ? event.channel : "other" } });
    }
    const response = NextResponse.json({ accepted: true }, { headers });
    if (!(await cookies()).has("staka_aid")) response.cookies.set("staka_aid", randomUUID(), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 86400 });
    return response;
  } catch (error) {
    return NextResponse.json({ accepted: false }, { status: error instanceof ApiError ? error.status : 503, headers: { ...headers, ...(error instanceof ApiError && error.retryAfter ? { "Retry-After": String(error.retryAfter) } : {}) } });
  }
}

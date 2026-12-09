import { api, ApiError } from "@/lib/api";
import { requireAdmin } from "@/lib/session";
export async function GET(_: Request, { params }: { params: Promise<{ id: string; kind: string }> }) {
  await requireAdmin();
  const { id, kind } = await params;
  const headers = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
  if (!["document", "logo"].includes(kind)) return new Response("Not found", { status: 404, headers });
  try {
    const result = await api<{ url: string }>(`/admin/brand-applications/${encodeURIComponent(id)}/${kind}`);
    const url = new URL(result.url);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("Invalid file link");
    return new Response(null, { status: 302, headers: { ...headers, Location: url.toString() } });
  } catch (error) { return new Response("This file is unavailable. Return to the application and try again.", { status: error instanceof ApiError ? error.status : 503, headers }); }
}

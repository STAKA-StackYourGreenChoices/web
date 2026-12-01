import { api, ApiError } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
export async function GET() {
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  if (!await getAccessToken()) return Response.json({ message: "Sign in to download your data." }, { status: 401, headers });
  try {
    const data = await api<unknown>("/me/export");
    return Response.json(data, { headers: { ...headers, "Content-Disposition": 'attachment; filename="staka-data.json"' } });
  } catch (error) {
    return Response.json({ message: error instanceof ApiError ? error.message : "Export unavailable. Try again." }, { status: error instanceof ApiError ? error.status : 503, headers });
  }
}

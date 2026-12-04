import { requireAdmin } from "@/lib/session";
import { AnalyticsDashboard } from "@/components/analytics-dashboard";
export const metadata = { title: "Analytics" };
export default async function Page() { await requireAdmin(); return <section className="space-y-6"><h1 className="text-3xl font-semibold">Analytics</h1><AnalyticsDashboard prefix="/admin/analytics" /></section>; }

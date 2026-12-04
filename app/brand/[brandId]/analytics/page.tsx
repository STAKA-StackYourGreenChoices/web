import { activeBrand } from "@/lib/brand-access";
import { AnalyticsDashboard } from "@/components/analytics-dashboard";
export default async function Page({ params }: { params: Promise<{ brandId: string }> }) {
  const { brandId } = await params;
  await activeBrand(brandId);
  return <section className="space-y-6"><h2 className="text-2xl font-semibold">Brand analytics</h2><AnalyticsDashboard prefix={`/brand/${brandId}/analytics`} /></section>;
}

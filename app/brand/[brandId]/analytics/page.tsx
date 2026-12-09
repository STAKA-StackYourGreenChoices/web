import { activeBrand } from "@/lib/brand-access";
export default async function Page({ params }: { params: Promise<{ brandId: string }> }) {
  await activeBrand((await params).brandId);
  return <section className="space-y-3"><h2 className="text-2xl font-semibold">Analytics</h2><p className="text-ink-muted">This area is being prepared. Your brand data will appear here when analytics is available.</p></section>;
}

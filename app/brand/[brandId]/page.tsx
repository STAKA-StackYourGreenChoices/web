import { activeBrand } from "@/lib/brand-access";
export default async function Overview({ params }: { params: Promise<{ brandId: string }> }) {
  const { membership } = await activeBrand((await params).brandId);
  return <section className="space-y-3"><h2 className="text-2xl font-semibold">Overview</h2><p>Your brand is active. You have {membership.role.toLowerCase()} access.</p><p className="text-ink-muted">Use Team and Settings to manage your brand. Claims and catalog operations will appear as those features become available.</p></section>;
}

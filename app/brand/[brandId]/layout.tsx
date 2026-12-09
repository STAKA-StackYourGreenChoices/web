import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { BrandSwitcher } from "@/components/brand-switcher";
import { brandAccess } from "@/lib/brand-access";
import { api } from "@/lib/api";
import { navFor } from "@/lib/nav";
import type { BrandApplication } from "@/lib/types";
const sections = [["", "Overview"], ["claims", "Claims"], ["products", "Products"], ["import", "Import"], ["rewards", "Rewards"], ["analytics", "Analytics"], ["team", "Team"], ["settings", "Settings"]];
export default async function BrandLayout({ params, children }: { params: Promise<{ brandId: string }>; children: React.ReactNode }) {
  const { brandId } = await params;
  const { me, membership } = await brandAccess(brandId);
  const inactive = membership.status !== "ACTIVE";
  const application = inactive && membership.role === "OWNER" ? (await api<BrandApplication[]>("/me/brand-applications")).find(brand => brand.id === brandId) : undefined;
  return <><AppHeader user={me} nav={navFor(me.role, me.brands)} /><main id="main" className="mx-auto w-full max-w-[1120px] flex-1 space-y-8 px-5 py-8">
    <header className="flex flex-wrap items-end justify-between gap-5"><div><p className="text-sm text-ink-muted">Brand portal</p><h1 className="mt-1 text-3xl font-semibold">{membership.name}</h1></div><BrandSwitcher brands={me.brands ?? []} selected={brandId} /></header>
    {inactive ? <section className="space-y-4 rounded-xl border border-line p-6"><h2 className="text-xl font-semibold">Brand access is {membership.status.toLowerCase()}</h2><p>{application?.reviewReason ?? "This brand is not active. Contact your brand owner for review details."}</p><p>Editing and brand operations are unavailable until the brand is active.</p><Link className="inline-flex min-h-11 items-center underline" href="/brand/status">View application status</Link></section> : <>
      <nav aria-label="Brand portal" className="flex flex-wrap gap-2 border-b border-line pb-4">{sections.map(([path, label]) => <Link key={path} className="inline-flex min-h-11 items-center rounded-lg px-3 text-indigo underline-offset-4 hover:underline" href={`/brand/${brandId}${path ? `/${path}` : ""}`}>{label}</Link>)}</nav>
      {children}
    </>}
  </main></>;
}

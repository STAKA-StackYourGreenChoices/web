import Link from "next/link";
import { currentUser } from "@/lib/brand-access";
import { api } from "@/lib/api";
import type { BrandApplication } from "@/lib/types";
import { BrandApplicationForm } from "@/components/brand-application-form";
export default async function BrandStatusPage() {
  const me = await currentUser();
  const applications = await api<BrandApplication[]>("/me/brand-applications");
  return <main id="main" className="mx-auto w-full max-w-3xl space-y-6 px-5 py-10"><Link href="/account" className="inline-flex min-h-11 items-center underline">Account</Link><h1 className="text-3xl font-semibold">Your brands</h1>
    {!me.brands?.length && <p>You don’t belong to a brand yet.</p>}
    <Link className="inline-flex min-h-11 items-center underline" href="/brand/apply">Apply for a brand account</Link>
    {applications.filter(brand => brand.status === "REJECTED").map(brand => <details key={brand.id}><summary className="min-h-11 cursor-pointer">Edit and resubmit {brand.name}</summary><p className="mb-4">{brand.reviewReason}</p><BrandApplicationForm id={brand.id} /></details>)}
    {me.brands?.map(brand => <section key={brand.id} className="space-y-3 border-b border-line py-5"><h2 className="text-xl font-semibold">{brand.name}</h2><p>Status: {brand.status.toLowerCase()}</p><p>{applications.find(item => item.id === brand.id)?.reviewReason}</p>{brand.status === "ACTIVE" && <Link className="inline-flex min-h-11 items-center underline" href={`/brand/${brand.id}`}>Open brand portal</Link>}</section>)}
  </main>;
}

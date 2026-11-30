import Link from "next/link";
import { LegalLinks } from "@/components/legal-links";
export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return <main id="main" className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-5 py-10">
    <Link href="/" className="inline-flex min-h-11 items-center font-semibold text-indigo underline">STAKA home</Link>
    <article className="space-y-6 [&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:text-xl [&_h2]:font-semibold [&_p]:leading-relaxed">{children}</article>
    <LegalLinks />
  </main>;
}

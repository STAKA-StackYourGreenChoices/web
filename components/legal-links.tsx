import Link from "next/link";
export function LegalLinks() {
  return <nav aria-label="Legal" className="flex flex-wrap gap-4 text-sm">
    <Link href="/privacy" className="inline-flex min-h-11 items-center underline">Privacy</Link>
    <Link href="/terms" className="inline-flex min-h-11 items-center underline">Terms</Link>
  </nav>;
}

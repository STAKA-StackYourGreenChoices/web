import Link from "next/link";
export const metadata = { title: "For brands" };
export default function JoinPage() { return <><h1>Put your brand’s facts on the tag</h1><p>Apply with your brand details and a business document. After review, manage your team and product information through the brand portal.</p><p>You’ll need an account to apply. Your documents are private and reviewed by authorised STAKA admins.</p><Link href="/brand/apply" className="inline-flex min-h-11 items-center rounded-lg bg-forest px-5 text-paper">Apply for a brand account</Link></>; }

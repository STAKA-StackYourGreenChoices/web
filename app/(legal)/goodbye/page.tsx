import Link from "next/link";
export const metadata = { title: "Account deleted" };
export default function GoodbyePage() {
  return <><h1>Your account has been deleted</h1><p>You’re signed out and your public shares have stopped. Private-file cleanup has been scheduled. Some transaction records remain as explained in our privacy notice.</p><Link href="/" className="inline-flex min-h-11 items-center underline">Return to STAKA</Link></>;
}

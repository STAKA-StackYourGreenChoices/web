import { requireSession } from "@/lib/session";
import { ActionForm } from "@/components/forms/action-form";
import { acceptInvite } from "../actions";
export const metadata = { title: "Brand invitation", referrer: "no-referrer" as const };
export default async function InvitePage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  await requireSession();
  const { token } = await searchParams;
  return <main id="main" className="mx-auto w-full max-w-xl space-y-6 px-5 py-10"><h1 className="text-3xl font-semibold">Join your brand team</h1><p>Sign in with the verified email or phone this invitation was sent to. Invitations expire after seven days and can only be accepted once.</p>
    {token && /^[a-f0-9]{64}$/.test(token) ? <ActionForm fields={[]} action={acceptInvite.bind(null, token)} label="Accept invitation" /> : <p role="alert">This invitation link is invalid. Ask your brand owner for a new one.</p>}</main>;
}

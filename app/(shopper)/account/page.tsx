import Link from "next/link";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { ActionForm } from "@/components/forms/action-form";
import { changePassword, updateProfile } from "./actions";
export const metadata = { title: "Account" };
export default async function AccountPage() {
  const me = await api<User>("/auth/me");
  return <div className="max-w-3xl space-y-10">
    <header><h1 className="text-3xl font-semibold">Your account</h1><p className="mt-2 text-ink-muted">Manage your profile and sign-in details.</p></header>
    <section className="space-y-5" aria-labelledby="profile-title"><h2 id="profile-title" className="text-xl font-semibold">Profile</h2>
      <ActionForm action={updateProfile} label="Save name" fields={[{ name: "name", label: "Your name", value: me.name, autoComplete: "name" }]} />
    </section>
    <section className="space-y-3" aria-labelledby="email-title"><h2 id="email-title" className="text-xl font-semibold">Email</h2><p>{me.email ?? "No email added"}</p><p className="text-sm text-ink-muted">{me.emailVerified ? "Email verified" : "Email not verified"}</p></section>
    <section aria-labelledby="phone-title"><h2 id="phone-title" className="text-xl font-semibold">Phone</h2><p className="mt-2 text-ink-muted">Phone sign-in settings are coming soon.</p></section>
    <section className="space-y-5" aria-labelledby="password-title"><h2 id="password-title" className="text-xl font-semibold">Password</h2>
      <ActionForm action={changePassword} label="Change password" fields={[{ name: "currentPassword", label: "Current password", type: "password", autoComplete: "current-password" }, { name: "newPassword", label: "New password", type: "password", autoComplete: "new-password", hint: "Use 8–72 characters." }]} />
    </section>
    <section><h2 className="text-xl font-semibold">Notifications</h2><p className="mt-2 text-ink-muted">Notification preferences are coming soon.</p></section>
    <section><h2 className="text-xl font-semibold">Your data</h2><p className="mt-2 text-ink-muted">Account download and deletion controls are coming soon.</p><Link className="inline-flex min-h-11 items-center underline" href="/privacy">Read our privacy notice</Link></section>
  </div>;
}

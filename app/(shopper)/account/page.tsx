import Link from "next/link";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";
import { ActionForm } from "@/components/forms/action-form";
import { addEmail, changePassword, setFirstPassword, updateProfile } from "./actions";
import { PhoneSettings } from "./phone-settings";
import { ExportButton } from "./export-button";
import { DeleteForm } from "./delete-form";
import { NotificationPreferences } from "@/components/notification-preferences";
import type { NotificationSettings } from "@/lib/types";
import { VerifyEmailBanner } from "../wardrobe/verify-email-banner";
export const metadata = { title: "Account" };
export default async function AccountPage() {
  const me = await api<User>("/auth/me");
  const preferences = await api<NotificationSettings>("/me/notification-settings").catch(() => null);
  return <div className="max-w-3xl space-y-10">
    <header><h1 className="text-3xl font-semibold">Your account</h1><p className="mt-2 text-ink-muted">Manage your profile and sign-in details.</p></header>
    <section className="space-y-5" aria-labelledby="profile-title"><h2 id="profile-title" className="text-xl font-semibold">Profile</h2>
      <ActionForm action={updateProfile} label="Save name" fields={[{ name: "name", label: "Your name", value: me.name, autoComplete: "name" }]} />
    </section>
    <section className="space-y-3" aria-labelledby="email-title"><h2 id="email-title" className="text-xl font-semibold">Email</h2>
      {me.email ? <><p>{me.email}</p>{me.emailVerified ? <p>Email verified</p> : <VerifyEmailBanner email={me.email} justJoined={false} />}</> : <ActionForm action={addEmail} label="Add an email" fields={[{ name: "email", label: "Email address", type: "email", autoComplete: "email" }]} />}</section>
    <section className="space-y-5" aria-labelledby="phone-title"><h2 id="phone-title" className="text-xl font-semibold">Phone</h2><PhoneSettings me={me} /></section>
    <section className="space-y-5" aria-labelledby="password-title"><h2 id="password-title" className="text-xl font-semibold">Password</h2>
      {me.hasPassword ? <ActionForm action={changePassword} label="Change password" fields={[{ name: "currentPassword", label: "Current password", type: "password", autoComplete: "current-password" }, { name: "newPassword", label: "New password", type: "password", autoComplete: "new-password", hint: "Use 8–72 characters." }]} />
        : me.emailVerified ? <ActionForm action={setFirstPassword} label="Set a password" fields={[{ name: "newPassword", label: "New password", type: "password", autoComplete: "new-password" }]} /> : <p>Add and verify an email before setting a password.</p>}
    </section>
    <section className="space-y-5"><h2 className="text-xl font-semibold">Notifications</h2>{preferences ? <NotificationPreferences settings={preferences} /> : <p>We couldn’t load your preferences. Refresh the page to try again.</p>}</section>
    <section className="space-y-5"><h2 className="text-xl font-semibold">Your data</h2><p>Download a private JSON copy of your account records, or permanently delete your account.</p><ExportButton /><DeleteForm hasPassword={Boolean(me.hasPassword)} hasPhone={Boolean(me.phone && me.phoneVerified)} /><Link className="inline-flex min-h-11 items-center underline" href="/privacy">Read our privacy notice</Link></section>
  </div>;
}

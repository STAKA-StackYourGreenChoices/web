import { AppHeader } from "@/components/app-header";
import { NotificationBell } from "@/components/notification-bell";
import Link from "next/link";
import { api } from "@/lib/api";
import { navFor } from "@/lib/nav";
import { requireAdmin } from "@/lib/session";
import type { User } from "@/lib/types";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const session = await requireAdmin();
  const me = await api<User>("/auth/me");
  return (
    <>
      <AppHeader user={me} nav={navFor(session.role, me.brands)} notifications={<NotificationBell />} />
      <main id="main" className="mx-auto w-full max-w-[1120px] flex-1 px-5 py-8 sm:px-6 sm:py-10">
        <nav aria-label="Admin" className="mb-8 flex flex-wrap gap-4 border-b border-line pb-4">{["products", "brands", "claims", "disputes", "analytics", "users", "rewards", "rewards/rules"].map(section => <Link key={section} href={`/admin/${section}`} className="inline-flex min-h-11 items-center capitalize text-indigo underline">{section === "rewards/rules" ? "Reward rules" : section === "rewards" ? "Brand rewards" : section}</Link>)}</nav>
        {children}
      </main>
    </>
  );
}

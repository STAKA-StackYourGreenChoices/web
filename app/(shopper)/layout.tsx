import { AppHeader } from "@/components/app-header";
import { NotificationBell } from "@/components/notification-bell";
import { api } from "@/lib/api";
import { navFor } from "@/lib/nav";
import { requireSession } from "@/lib/session";
import type { User } from "@/lib/types";

export default async function ShopperLayout({ children }: LayoutProps<"/">) {
  const session = await requireSession();
  const me = await api<User>("/auth/me");
  return (
    <>
      <AppHeader user={me} nav={navFor(session.role, me.brands)} notifications={<NotificationBell />} />
      <main id="main" className="mx-auto w-full max-w-[1120px] flex-1 px-5 py-8 sm:px-6 sm:py-12">
        {children}
      </main>
    </>
  );
}

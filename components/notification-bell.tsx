import Link from "next/link";
import { Bell } from "lucide-react";
import { api } from "@/lib/api";
import type { NotificationItem } from "@/lib/types";
export async function NotificationBell() {
  let count: number | undefined;
  try { count = (await api<NotificationItem[]>("/me/notifications")).filter(item => !item.readAt).length; }
  catch { /* Keep the inbox reachable even when the count is unavailable. */ }
  return <Link href="/notifications" aria-label={count === undefined ? "Notifications" : `Notifications, ${count} unread in recent inbox`} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2 hover:bg-paper/10"><Bell className="size-5" aria-hidden />{Boolean(count) && <span className="text-xs tabular-nums">{count}</span>}</Link>;
}

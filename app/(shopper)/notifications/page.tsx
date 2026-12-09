import { api } from "@/lib/api";
import type { NotificationItem } from "@/lib/types";
import { ActionForm } from "@/components/forms/action-form";
import { markRead } from "./actions";
export const metadata = { title: "Notifications" };
export default async function NotificationsPage() {
  const items = await api<NotificationItem[]>("/me/notifications");
  return <section className="space-y-6"><h1 className="text-3xl font-semibold">Notifications</h1><p className="text-ink-muted">Your latest 100 notifications. The bell counts unread items in this list.</p>{items.some(item => !item.readAt) && <ActionForm fields={[]} action={markRead.bind(null, null)} label="Mark all as read" />}
    {!items.length ? <p>You’re all caught up. New notifications will appear here.</p> : <ul className="divide-y divide-line">{items.map(item => <li key={item.id} className="space-y-3 py-5"><div className="flex flex-wrap justify-between gap-2"><h2 className="text-lg font-semibold">{item.title}{!item.readAt && <span className="ml-2 text-sm text-indigo">Unread</span>}</h2><time className="text-sm text-ink-muted" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</time></div><p>{item.body}</p>{!item.readAt && <ActionForm fields={[]} action={markRead.bind(null, item.id)} label="Mark as read" />}</li>)}</ul>}
  </section>;
}

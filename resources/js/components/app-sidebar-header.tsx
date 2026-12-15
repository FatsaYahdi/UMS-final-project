import { router } from '@inertiajs/react';
import { Bell, CheckCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';

interface NotificationItem {
    id: string;
    title: string;
    message: string;
    url: string;
    read_at: string | null;
    created_at: string;
}

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const [open, setOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [items, setItems] = useState<NotificationItem[]>([]);

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/notifications', {
                headers: { Accept: 'application/json' },
            });
            if (res.ok) {
                const data = await res.json();
                setUnreadCount(data.unread_count ?? 0);
                setItems(data.notifications ?? []);
            }
        } catch {
            // abaikan error jaringan sementara
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const handleReadOne = (item: NotificationItem) => {
        router.post(
            `/notifications/${item.id}/read`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setOpen(false);
                    fetchNotifications();
                    if (item.url) {
                        router.visit(item.url);
                    }
                },
            },
        );
    };

    const handleReadAll = () => {
        router.post(
            '/notifications/read-all',
            {},
            {
                preserveScroll: true,
                onSuccess: () => fetchNotifications(),
            },
        );
    };

    return (
        <header className="border-sidebar-border/50 flex h-16 shrink-0 items-center justify-between gap-2 border-b px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <div className="relative">
                <button
                    type="button"
                    onClick={() => setOpen((prev) => !prev)}
                    className="relative rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    title="Notifikasi"
                >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                            {unreadCount}
                        </span>
                    )}
                </button>

                {open && (
                    <div className="absolute right-0 z-50 mt-2 w-80 rounded-xl border bg-card p-3 shadow-lg">
                        <div className="mb-2 flex items-center justify-between border-b pb-2">
                            <span className="text-sm font-semibold">
                                Notifikasi
                            </span>
                            {unreadCount > 0 && (
                                <button
                                    type="button"
                                    onClick={handleReadAll}
                                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                                >
                                    <CheckCheck className="h-3.5 w-3.5" />
                                    Tandai semua dibaca
                                </button>
                            )}
                        </div>

                        {items.length === 0 ? (
                            <p className="py-6 text-center text-xs text-muted-foreground">
                                Belum ada notifikasi baru.
                            </p>
                        ) : (
                            <div className="max-h-72 divide-y overflow-y-auto">
                                {items.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => handleReadOne(item)}
                                        className={`w-full px-2 py-2.5 text-left transition hover:bg-muted/50 ${
                                            !item.read_at
                                                ? 'bg-indigo-50/40 dark:bg-indigo-950/20'
                                                : ''
                                        }`}
                                    >
                                        <p className="text-xs font-semibold">
                                            {item.title}
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            {item.message}
                                        </p>
                                        <span className="mt-1 block text-[10px] text-muted-foreground">
                                            {item.created_at}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
}
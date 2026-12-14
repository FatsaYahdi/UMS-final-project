import { Head, Link } from '@inertiajs/react';
import { AlertCircle, ArrowUpRight, CreditCard, FileText } from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

interface TenantDashboardProps {
    stats: {
        unpaidInvoices: number;
    };
    recentInvoices: Array<{
        id: number;
        invoice_number?: string;
        total_amount?: number;
        status?: string;
        due_date?: string;
    }>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'My Room', href: '/dashboard' },
];

export default function TenantDashboard({
    stats,
    recentInvoices = [],
}: TenantDashboardProps) {
    const formatRupiah = (amount: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tenant Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-6 shadow-xs sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Selamat Datang di KostApp
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Pantau informasi kamar dan status tagihan bulanan
                            Anda di sini.
                        </p>
                    </div>
                    <Link
                        href="/invoices"
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                    >
                        <CreditCard className="h-4 w-4" />
                        Lihat Tagihan Saya
                    </Link>
                </div>

                {/* Kartu Ringkasan Tenant */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                Tagihan Belum Dibayar
                            </span>
                            <AlertCircle className="h-5 w-5 text-amber-500" />
                        </div>
                        <div className="mt-3">
                            <span className="text-3xl font-bold text-amber-600">
                                {stats?.unpaidInvoices ?? 0}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Segera lakukan pembayaran sebelum tanggal jatuh tempo
                        </p>
                    </div>

                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                Riwayat Tagihan
                            </span>
                            <FileText className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div className="mt-3">
                            <span className="text-3xl font-bold">
                                {recentInvoices.length}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Total tagihan yang tercatat pada akun Anda
                        </p>
                    </div>
                </div>

                {/* Daftar Tagihan Terakhir */}
                <div className="rounded-2xl border bg-card p-5 shadow-xs">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-semibold">Tagihan Terakhir Anda</h2>
                        <Link
                            href="/invoices"
                            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                        >
                            Semua tagihan
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>

                    {recentInvoices.length === 0 ? (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                            Belum ada tagihan untuk akun Anda saat ini.
                        </p>
                    ) : (
                        <div className="divide-y">
                            {recentInvoices.map((inv) => (
                                <div
                                    key={inv.id}
                                    className="flex items-center justify-between py-3 text-sm"
                                >
                                    <div>
                                        <p className="font-medium">
                                            {inv.invoice_number ??
                                                `INV-#${inv.id}`}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Jatuh tempo: {inv.due_date ?? '-'}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold">
                                            {formatRupiah(
                                                inv.total_amount ?? 0,
                                            )}
                                        </p>
                                        <span className="text-xs capitalize text-muted-foreground">
                                            {inv.status ?? 'unpaid'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
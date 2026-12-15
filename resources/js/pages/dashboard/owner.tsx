import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowUpRight,
    Building2,
    DoorOpen,
    FileText,
    Plus,
    Receipt,
    Users,
    Wallet,
} from 'lucide-react';

interface OwnerDashboardProps {
    stats?: {
        occupiedRooms?: number;
        totalRooms?: number;
        activeTenants?: number;
        unpaidInvoices?: number;
        monthlyIncome?: number;
    };
    recentInvoices?: Array<{
        id: number;
        invoice_number?: string;
        tenant_name?: string;
        room_number?: string;
        amount?: number;
        status?: string;
    }>;
    availableRooms?: Array<{
        id: number;
        room_number?: string;
        type?: string;
        price?: number;
    }>;
    [key: string]: unknown;
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function OwnerDashboard({
    stats = {},
    recentInvoices = [],
    availableRooms = [],
}: OwnerDashboardProps) {
    const { auth } = usePage<{ auth?: { user?: { name?: string } } }>().props;

    const occupiedRooms = stats.occupiedRooms ?? 0;
    const totalRooms = stats.totalRooms ?? 0;
    const occupancyRate =
        totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
    const availableCount = Math.max(0, totalRooms - occupiedRooms);

    const formatRupiah = (amount: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard — KostKu" />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Clean Top Header Card */}
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-emerald-600" />
                            <span className="text-xs font-medium text-slate-500">
                                Ringkasan Operasional • {auth?.user?.name ?? 'Owner'}
                            </span>
                        </div>
                        <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                            Dashboard Pemilik Kost
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-500">
                            Pantau ketersediaan kamar, kontrak aktif, tagihan, dan
                            pemasukan bulan berjalan.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href="/facilities"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            Kelola Fasilitas
                        </Link>
                        <Link
                            href="/incomes"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-2xs transition hover:bg-slate-800"
                        >
                            <FileText className="h-3.5 w-3.5" />
                            Laporan PDF
                        </Link>
                    </div>
                </div>

                {/* 4 Clean KPI Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {/* Okupansi Kamar */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-slate-300">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">
                                Okupansi Kamar
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                                <Building2 className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-bold tracking-tight text-slate-900">
                                {occupiedRooms}/{totalRooms}
                            </span>
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                                {occupancyRate}% terisi
                            </span>
                        </div>

                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                style={{ width: `${occupancyRate}%` }}
                                className="h-full rounded-full bg-slate-900 transition-all duration-500"
                            />
                        </div>

                        <p className="mt-2 text-xs text-slate-500">
                            {availableCount} kamar tersedia saat ini
                        </p>
                    </div>

                    {/* Penghuni Aktif */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-slate-300">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">
                                Penghuni Aktif
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                                <Users className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="text-2xl font-bold tracking-tight text-slate-900">
                                {stats.activeTenants ?? 0}
                            </span>
                        </div>

                        <p className="mt-5 text-xs text-slate-500">
                            Kontrak sewa sedang berjalan
                        </p>
                    </div>

                    {/* Tagihan Belum Lunas */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-slate-300">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">
                                Tagihan Belum Lunas
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                                <AlertCircle className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="text-2xl font-bold tracking-tight text-amber-700">
                                {stats.unpaidInvoices ?? 0}
                            </span>
                        </div>

                        <p className="mt-5 text-xs text-slate-500">
                            Menunggu pembayaran / verifikasi
                        </p>
                    </div>

                    {/* Pemasukan Bulan Ini */}
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-slate-300">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-slate-500">
                                Pemasukan Bulan Ini
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                <Wallet className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="text-2xl font-bold tracking-tight text-emerald-700">
                                {formatRupiah(stats.monthlyIncome ?? 0)}
                            </span>
                        </div>

                        <p className="mt-5 text-xs text-slate-500">
                            Total pembayaran terverifikasi
                        </p>
                    </div>
                </div>

                {/* Bottom Two Columns */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Tagihan Terbaru */}
                    <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <Receipt className="h-4 w-4 text-slate-600" />
                                <h2 className="text-sm font-semibold text-slate-900">
                                    Tagihan Terbaru
                                </h2>
                            </div>
                            <Link
                                href="/invoices"
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                            >
                                Lihat semua
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        {recentInvoices.length > 0 ? (
                            <div className="divide-y divide-slate-100">
                                {recentInvoices.map((inv) => (
                                    <div
                                        key={inv.id}
                                        className="flex items-center justify-between py-3 text-sm"
                                    >
                                        <div>
                                            <p className="font-medium text-slate-900">
                                                {inv.invoice_number ?? `INV-#${inv.id}`}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {inv.tenant_name ?? 'Penghuni'} • Kamar{' '}
                                                {inv.room_number ?? '-'}
                                            </p>
                                        </div>
                                        <span className="font-semibold text-slate-900">
                                            {formatRupiah(inv.amount ?? 0)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center">
                                <Receipt className="mb-2 h-7 w-7 text-slate-300" />
                                <p className="text-xs font-medium text-slate-600">
                                    Belum ada data tagihan tercatat
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-400">
                                    Tagihan penghuni terbaru akan tampil di sini.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Kamar Kosong */}
                    <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
                        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <DoorOpen className="h-4 w-4 text-slate-600" />
                                <h2 className="text-sm font-semibold text-slate-900">
                                    Kamar Kosong (Siap Huni)
                                </h2>
                            </div>
                            <Link
                                href="/rooms"
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                            >
                                Kelola kamar
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        {availableRooms.length > 0 ? (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {availableRooms.map((room) => (
                                    <div
                                        key={room.id}
                                        className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-semibold text-slate-900">
                                                Kamar {room.room_number}
                                            </span>
                                            <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                                                Tersedia
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {room.type ?? 'Standar'}
                                        </p>
                                        <p className="mt-2 text-xs font-semibold text-slate-900">
                                            {formatRupiah(room.price ?? 0)} / bulan
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center">
                                <DoorOpen className="mb-2 h-7 w-7 text-slate-300" />
                                <p className="text-xs font-medium text-slate-600">
                                    Tidak ada data kamar kosong saat ini
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-400">
                                    Tambahkan unit kamar baru melalui menu Rooms.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
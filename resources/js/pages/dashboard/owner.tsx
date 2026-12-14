import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowUpRight,
    DoorOpen,
    Sparkles,
    Users,
    Wallet,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

interface OwnerDashboardProps {
    stats: {
        totalRooms: number;
        occupiedRooms: number;
        vacantRooms: number;
        activeTenants: number;
        unpaidInvoices: number;
        monthlyIncome: number;
    };
    recentInvoices: Array<{
        id: number;
        invoice_number?: string;
        total_amount?: number;
        status?: string;
        due_date?: string;
    }>;
    vacantRoomsList: Array<{
        id: number;
        room_number?: string;
        name?: string;
        price?: number;
    }>;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
];

export default function OwnerDashboard({
    stats,
    recentInvoices = [],
    vacantRoomsList = [],
}: OwnerDashboardProps) {
    const formatRupiah = (amount: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);

    const occupancyRate =
        stats.totalRooms > 0
            ? Math.round((stats.occupiedRooms / stats.totalRooms) * 100)
            : 0;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Owner Dashboard" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Banner Sambutan */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-6 shadow-xs sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Ringkasan Operasional Kost
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Pantau okupansi kamar, penghuni aktif, dan status
                            pembayaran bulan ini.
                        </p>
                    </div>
                    <Link
                        href="/facilities"
                        className="inline-flex items-center gap-2 rounded-lg border bg-background px-4 py-2 text-sm font-medium transition hover:bg-muted"
                    >
                        <Sparkles className="h-4 w-4 text-indigo-600" />
                        Kelola Fasilitas
                    </Link>
                </div>

                {/* 4 Summary Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                Okupansi Kamar
                            </span>
                            <DoorOpen className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-3xl font-bold">
                                {stats.occupiedRooms}/{stats.totalRooms}
                            </span>
                            <span className="text-xs font-medium text-emerald-600">
                                ({occupancyRate}% terisi)
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {stats.vacantRooms} kamar tersedia saat ini
                        </p>
                    </div>

                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                Penghuni Aktif
                            </span>
                            <Users className="h-5 w-5 text-sky-600" />
                        </div>
                        <div className="mt-3">
                            <span className="text-3xl font-bold">
                                {stats.activeTenants}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Kontrak sewa sedang berjalan
                        </p>
                    </div>

                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                Tagihan Belum Lunas
                            </span>
                            <AlertCircle className="h-5 w-5 text-amber-500" />
                        </div>
                        <div className="mt-3">
                            <span className="text-3xl font-bold text-amber-600">
                                {stats.unpaidInvoices}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Menunggu pembayaran / verifikasi
                        </p>
                    </div>

                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                Pemasukan Bulan Ini
                            </span>
                            <Wallet className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div className="mt-3">
                            <span className="text-2xl font-bold text-emerald-600">
                                {formatRupiah(stats.monthlyIncome)}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Total pembayaran terverifikasi
                        </p>
                    </div>
                </div>

                {/* 2 Tabel Ringkasan Bawah */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Tagihan Terbaru */}
                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="font-semibold">Tagihan Terbaru</h2>
                            <Link
                                href="/invoices"
                                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                            >
                                Lihat semua
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                        {recentInvoices.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                Belum ada data tagihan yang tercatat.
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
                                                Jatuh tempo:{' '}
                                                {inv.due_date ?? '-'}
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

                    {/* Kamar Tersedia (Vacant) */}
                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="font-semibold">
                                Kamar Kosong (Siap Huni)
                            </h2>
                            <Link
                                href="/rooms"
                                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline"
                            >
                                Kelola kamar
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                        {vacantRoomsList.length === 0 ? (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                Tidak ada data kamar kosong saat ini.
                            </p>
                        ) : (
                            <div className="divide-y">
                                {vacantRoomsList.map((room) => (
                                    <div
                                        key={room.id}
                                        className="flex items-center justify-between py-3 text-sm"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                Kamar{' '}
                                                {room.room_number ??
                                                    room.name ??
                                                    room.id}
                                            </p>
                                            <span className="text-xs text-emerald-600">
                                                Tersedia (Vacant)
                                            </span>
                                        </div>
                                        <p className="font-semibold">
                                            {formatRupiah(room.price ?? 0)}
                                            <span className="text-xs font-normal text-muted-foreground">
                                                /bln
                                            </span>
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
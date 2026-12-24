import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowUpRight,
    BarChart3,
    Building2,
    DoorOpen,
    FileSpreadsheet,
    Plus,
    Receipt,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

interface RevenuePoint {
    month: string;
    total: number;
}

interface OwnerDashboardProps {
    stats?: {
        occupiedRooms?: number;
        totalRooms?: number;
        activeTenants?: number;
        unpaidInvoices?: number;
        monthlyIncome?: number;
    };
    monthlyRevenue?: RevenuePoint[];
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

// Data fallback sementara jika backend belum mengirim monthlyRevenue
const defaultRevenueData: RevenuePoint[] = [
    { month: 'Jul', total: 4200000 },
    { month: 'Agu', total: 5100000 },
    { month: 'Sep', total: 4850000 },
    { month: 'Okt', total: 5900000 },
    { month: 'Nov', total: 6350000 },
    { month: 'Des', total: 7200000 },
];
export default function OwnerDashboard({
    stats = {},
    monthlyRevenue = [],
    recentInvoices = [],
    availableRooms = [],
}: OwnerDashboardProps) {
    const { auth } = usePage<{ auth?: { user?: { name?: string } } }>().props;
    const [chartType, setChartType] = useState<'bar' | 'area'>('bar');

    const occupiedRooms = stats.occupiedRooms ?? 0;
    const totalRooms = stats.totalRooms ?? 0;
    const occupancyRate =
        totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;
    const availableCount = Math.max(0, totalRooms - occupiedRooms);

    const chartData =
        monthlyRevenue.length > 0 ? monthlyRevenue : defaultRevenueData;
    const isUsingSampleData = monthlyRevenue.length === 0;

    const formatRupiah = (amount: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);

    const formatShortRupiah = (value: number) => {
        if (value >= 1_000_000) {
            return `Rp ${(value / 1_000_000).toFixed(1)}jt`;
        }
        if (value >= 1_000) {
            return `Rp ${Math.round(value / 1_000)}rb`;
        }
        return `Rp ${value}`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard — KostPilot" />

            <div className="flex flex-1 flex-col gap-6 bg-background p-4 text-foreground md:p-6">
                {/* Hero Banner */}
                <div className="rounded-2xl bg-secondary p-6 text-primary-foreground shadow-sm md:p-7">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-0.5 text-[11px] font-medium text-primary-foreground/80">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                Panel Pemilik Kost • {auth?.user?.name ?? 'Owner'}
                            </div>
                            <h1 className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">
                                Ringkasan Operasional Kost
                            </h1>
                            <p className="mt-1 text-xs text-primary-foreground/80 sm:text-sm">
                                Pantau tingkat hunian kamar, penghuni aktif, tagihan
                                berjalan, dan pemasukan bulan ini.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href="/facilities"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-primary-foreground/20 bg-primary-foreground/10 px-3.5 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-primary-foreground/20"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Kelola Fasilitas
                            </Link>
                            <Link
                                href="/incomes"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-background px-3.5 py-2 text-xs font-bold text-foreground shadow-2xs transition hover:bg-muted"
                            >
                                <FileSpreadsheet className="h-3.5 w-3.5" />
                                Laporan PDF
                            </Link>
                        </div>
                    </div>
                </div>

                {/* 4 KPI Stat Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {/* Okupansi Kamar */}
                    <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-muted-foreground">
                                Okupansi Kamar
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Building2 className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold">
                                {occupiedRooms}/{totalRooms}
                            </span>
                            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                {occupancyRate}% terisi
                            </span>
                        </div>

                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                                style={{ width: `${occupancyRate}%` }}
                                className="h-full rounded-full bg-primary transition-all duration-500"
                            />
                        </div>

                        <p className="mt-2 text-xs text-muted-foreground">
                            {availableCount} kamar tersedia saat ini
                        </p>
                    </div>

                    {/* Penghuni Aktif */}
                    <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-muted-foreground">
                                Penghuni Aktif
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground">
                                <Users className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="text-2xl font-extrabold">
                                {stats.activeTenants ?? 0}
                            </span>
                        </div>

                        <p className="mt-5 text-xs text-muted-foreground">
                            Kontrak sewa sedang berjalan
                        </p>
                    </div>

                    {/* Tagihan Belum Lunas */}
                    <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-muted-foreground">
                                Tagihan Belum Lunas
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400">
                                <AlertCircle className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="text-2xl font-extrabold text-amber-700 dark:text-amber-400">
                                {stats.unpaidInvoices ?? 0}
                            </span>
                        </div>

                        <p className="mt-5 text-xs text-muted-foreground">
                            Menunggu pembayaran / verifikasi
                        </p>
                    </div>

                    {/* Pemasukan Bulan Ini */}
                    <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-muted-foreground">
                                Pemasukan Bulan Ini
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                                <Wallet className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                                {formatRupiah(stats.monthlyIncome ?? 0)}
                            </span>
                        </div>

                        <p className="mt-5 text-xs text-muted-foreground">
                            Total pembayaran terverifikasi
                        </p>
                    </div>
                </div>

                {/* Interactive Revenue Chart Card */}
                <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-2xs md:p-6">
                    <div className="mb-5 flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex items-center gap-2">
                                <BarChart3 className="h-4 w-4 text-primary" />
                                <h2 className="text-sm font-bold text-foreground">
                                    Grafik Pemasukan Bulanan
                                </h2>
                                {isUsingSampleData && (
                                    <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                                        Data Simulasi
                                    </span>
                                )}
                            </div>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                                Arahkan kursor ke grafik untuk melihat nominal pemasukan
                                per bulan.
                            </p>
                        </div>

                        {/* Toggle Bar / Area */}
                        <div className="inline-flex rounded-lg border border-border bg-muted p-1">
                            <button
                                type="button"
                                onClick={() => setChartType('bar')}
                                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition ${
                                    chartType === 'bar'
                                        ? 'bg-card text-primary shadow-2xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <BarChart3 className="h-3.5 w-3.5" />
                                Batang
                            </button>
                            <button
                                type="button"
                                onClick={() => setChartType('area')}
                                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition ${
                                    chartType === 'area'
                                        ? 'bg-card text-primary shadow-2xs'
                                        : 'text-muted-foreground hover:text-foreground'
                                }`}
                            >
                                <TrendingUp className="h-3.5 w-3.5" />
                                Area
                            </button>
                        </div>
                    </div>

                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            {chartType === 'bar' ? (
                                <BarChart
                                    data={chartData}
                                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="var(--border)"
                                    />
                                    <XAxis
                                        dataKey="month"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                                        tickFormatter={formatShortRupiah}
                                        width={68}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'var(--muted)' }}
                                        formatter={(value) => [
                                            formatRupiah(Number(value ?? 0)),
                                            'Pemasukan',
                                        ]}
                                        contentStyle={{
                                            borderRadius: '10px',
                                            border: '1px solid var(--border)',
                                            backgroundColor: 'var(--card)',
                                            color: 'var(--card-foreground)',
                                            boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                                            fontSize: '12px',
                                        }}
                                    />
                                    <Bar
                                        dataKey="total"
                                        fill="var(--primary)"
                                        radius={[6, 6, 0, 0]}
                                        maxBarSize={48}
                                    />
                                </BarChart>
                            ) : (
                                <AreaChart
                                    data={chartData}
                                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                                >
                                    <defs>
                                        <linearGradient
                                            id="kostPilotRed"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="var(--primary)"
                                                stopOpacity={0.28}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="var(--primary)"
                                                stopOpacity={0.02}
                                            />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="var(--border)"
                                    />
                                    <XAxis
                                        dataKey="month"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                                        tickFormatter={formatShortRupiah}
                                        width={68}
                                    />
                                    <Tooltip
                                        formatter={(value) => [
                                            formatRupiah(Number(value ?? 0)),
                                            'Pemasukan',
                                        ]}
                                        contentStyle={{
                                            borderRadius: '10px',
                                            border: '1px solid var(--border)',
                                            backgroundColor: 'var(--card)',
                                            color: 'var(--card-foreground)',
                                            boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                                            fontSize: '12px',
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="total"
                                        stroke="var(--primary)"
                                        strokeWidth={2.5}
                                        fillOpacity={1}
                                        fill="url(#kostPilotRed)"
                                    />
                                </AreaChart>
                            )}
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Bottom Two Columns */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Tagihan Terbaru */}
                    <div className="flex flex-col rounded-xl border border-border bg-card p-5 text-card-foreground shadow-2xs">
                        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                            <div className="flex items-center gap-2">
                                <Receipt className="h-4 w-4 text-primary" />
                                <h2 className="text-sm font-bold">
                                    Tagihan Terbaru
                                </h2>
                            </div>
                            <Link
                                href="/invoices"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                            >
                                Lihat semua
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        {recentInvoices.length > 0 ? (
                            <div className="divide-y divide-border">
                                {recentInvoices.map((inv) => (
                                    <div
                                        key={inv.id}
                                        className="flex items-center justify-between py-3 text-sm"
                                    >
                                        <div>
                                            <p className="font-semibold">
                                                {inv.invoice_number ?? `INV-#${inv.id}`}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {inv.tenant_name ?? 'Penghuni'} • Kamar{' '}
                                                {inv.room_number ?? '-'}
                                            </p>
                                        </div>
                                        <span className="font-bold">
                                            {formatRupiah(inv.amount ?? 0)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/50 py-10 text-center">
                                <Receipt className="mb-2 h-7 w-7 text-muted-foreground/50" />
                                <p className="text-xs font-semibold text-muted-foreground">
                                    Belum ada data tagihan tercatat
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground/70">
                                    Tagihan penghuni terbaru akan tampil di sini.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Kamar Kosong */}
                    <div className="flex flex-col rounded-xl border border-border bg-card p-5 text-card-foreground shadow-2xs">
                        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                            <div className="flex items-center gap-2">
                                <DoorOpen className="h-4 w-4 text-primary" />
                                <h2 className="text-sm font-bold">
                                    Kamar Kosong (Siap Huni)
                                </h2>
                            </div>
                            <Link
                                href="/rooms"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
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
                                        className="rounded-lg border border-border bg-muted/50 p-3.5"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-bold">
                                                Kamar {room.room_number}
                                            </span>
                                            <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                                                Tersedia
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            {room.type ?? 'Standar'}
                                        </p>
                                        <p className="mt-2 text-xs font-bold text-primary">
                                            {formatRupiah(room.price ?? 0)} / bulan
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/50 py-10 text-center">
                                <DoorOpen className="mb-2 h-7 w-7 text-muted-foreground/50" />
                                <p className="text-xs font-semibold text-muted-foreground">
                                    Tidak ada data kamar kosong saat ini
                                </p>
                                <p className="mt-0.5 text-[11px] text-muted-foreground/70">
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
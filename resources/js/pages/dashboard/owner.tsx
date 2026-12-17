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

            <div className="flex flex-1 flex-col gap-6 bg-[#FAF8F5]/60 p-4 md:p-6">
                {/* Maroon Hero Banner matching KostPilot theme */}
                <div className="rounded-2xl bg-[#6D1212] p-6 text-white shadow-sm md:p-7">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-medium text-red-100">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                Panel Pemilik Kost • {auth?.user?.name ?? 'Owner'}
                            </div>
                            <h1 className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">
                                Ringkasan Operasional Kost
                            </h1>
                            <p className="mt-1 text-xs text-red-100/85 sm:text-sm">
                                Pantau tingkat hunian kamar, penghuni aktif, tagihan
                                berjalan, dan pemasukan bulan ini.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href="/facilities"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Kelola Fasilitas
                            </Link>
                            <Link
                                href="/incomes"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#6D1212] shadow-2xs transition hover:bg-red-50"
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
                    <div className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-stone-500">
                                Okupansi Kamar
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#B91C1C]">
                                <Building2 className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-2xl font-extrabold text-stone-900">
                                {occupiedRooms}/{totalRooms}
                            </span>
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                                {occupancyRate}% terisi
                            </span>
                        </div>

                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                            <div
                                style={{ width: `${occupancyRate}%` }}
                                className="h-full rounded-full bg-[#B91C1C] transition-all duration-500"
                            />
                        </div>

                        <p className="mt-2 text-xs text-stone-500">
                            {availableCount} kamar tersedia saat ini
                        </p>
                    </div>

                    {/* Penghuni Aktif */}
                    <div className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-stone-500">
                                Penghuni Aktif
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-700">
                                <Users className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="text-2xl font-extrabold text-stone-900">
                                {stats.activeTenants ?? 0}
                            </span>
                        </div>

                        <p className="mt-5 text-xs text-stone-500">
                            Kontrak sewa sedang berjalan
                        </p>
                    </div>

                    {/* Tagihan Belum Lunas */}
                    <div className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-stone-500">
                                Tagihan Belum Lunas
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                                <AlertCircle className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="text-2xl font-extrabold text-amber-700">
                                {stats.unpaidInvoices ?? 0}
                            </span>
                        </div>

                        <p className="mt-5 text-xs text-stone-500">
                            Menunggu pembayaran / verifikasi
                        </p>
                    </div>

                    {/* Pemasukan Bulan Ini */}
                    <div className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-2xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-stone-500">
                                Pemasukan Bulan Ini
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                <Wallet className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="mt-3">
                            <span className="text-2xl font-extrabold text-emerald-700">
                                {formatRupiah(stats.monthlyIncome ?? 0)}
                            </span>
                        </div>

                        <p className="mt-5 text-xs text-stone-500">
                            Total pembayaran terverifikasi
                        </p>
                    </div>
                </div>

                {/* Interactive Revenue Chart Card */}
                <div className="rounded-xl border border-stone-200/90 bg-white p-5 shadow-2xs md:p-6">
                    <div className="mb-5 flex flex-col justify-between gap-3 border-b border-stone-100 pb-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex items-center gap-2">
                                <BarChart3 className="h-4 w-4 text-[#B91C1C]" />
                                <h2 className="text-sm font-bold text-stone-900">
                                    Grafik Pemasukan Bulanan
                                </h2>
                                {isUsingSampleData && (
                                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                        Data Simulasi
                                    </span>
                                )}
                            </div>
                            <p className="mt-0.5 text-xs text-stone-500">
                                Arahkan kursor ke grafik untuk melihat nominal pemasukan
                                per bulan.
                            </p>
                        </div>

                        {/* Toggle Bar / Area */}
                        <div className="inline-flex rounded-lg border border-stone-200 bg-stone-50 p-1">
                            <button
                                type="button"
                                onClick={() => setChartType('bar')}
                                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition ${
                                    chartType === 'bar'
                                        ? 'bg-white text-[#B91C1C] shadow-2xs'
                                        : 'text-stone-500 hover:text-stone-800'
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
                                        ? 'bg-white text-[#B91C1C] shadow-2xs'
                                        : 'text-stone-500 hover:text-stone-800'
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
                                        stroke="#E7E5E4"
                                    />
                                    <XAxis
                                        dataKey="month"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#78716C', fontSize: 12 }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#78716C', fontSize: 11 }}
                                        tickFormatter={formatShortRupiah}
                                        width={68}
                                    />
                                    <Tooltip
                                        cursor={{ fill: '#FEF2F2' }}
                                        formatter={(value) => [
                                            formatRupiah(Number(value ?? 0)),
                                            'Pemasukan',
                                        ]}
                                        contentStyle={{
                                            borderRadius: '10px',
                                            border: '1px solid #E7E5E4',
                                            boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                                            fontSize: '12px',
                                        }}
                                    />
                                    <Bar
                                        dataKey="total"
                                        fill="#B91C1C"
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
                                                stopColor="#B91C1C"
                                                stopOpacity={0.28}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#B91C1C"
                                                stopOpacity={0.02}
                                            />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="#E7E5E4"
                                    />
                                    <XAxis
                                        dataKey="month"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#78716C', fontSize: 12 }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#78716C', fontSize: 11 }}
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
                                            border: '1px solid #E7E5E4',
                                            boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
                                            fontSize: '12px',
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="total"
                                        stroke="#B91C1C"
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
                    <div className="flex flex-col rounded-xl border border-stone-200/90 bg-white p-5 shadow-2xs">
                        <div className="mb-4 flex items-center justify-between border-b border-stone-100 pb-3">
                            <div className="flex items-center gap-2">
                                <Receipt className="h-4 w-4 text-[#B91C1C]" />
                                <h2 className="text-sm font-bold text-stone-900">
                                    Tagihan Terbaru
                                </h2>
                            </div>
                            <Link
                                href="/invoices"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline"
                            >
                                Lihat semua
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>

                        {recentInvoices.length > 0 ? (
                            <div className="divide-y divide-stone-100">
                                {recentInvoices.map((inv) => (
                                    <div
                                        key={inv.id}
                                        className="flex items-center justify-between py-3 text-sm"
                                    >
                                        <div>
                                            <p className="font-semibold text-stone-900">
                                                {inv.invoice_number ?? `INV-#${inv.id}`}
                                            </p>
                                            <p className="text-xs text-stone-500">
                                                {inv.tenant_name ?? 'Penghuni'} • Kamar{' '}
                                                {inv.room_number ?? '-'}
                                            </p>
                                        </div>
                                        <span className="font-bold text-stone-900">
                                            {formatRupiah(inv.amount ?? 0)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-stone-200 bg-[#FAF8F5] py-10 text-center">
                                <Receipt className="mb-2 h-7 w-7 text-stone-300" />
                                <p className="text-xs font-semibold text-stone-600">
                                    Belum ada data tagihan tercatat
                                </p>
                                <p className="mt-0.5 text-[11px] text-stone-400">
                                    Tagihan penghuni terbaru akan tampil di sini.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Kamar Kosong */}
                    <div className="flex flex-col rounded-xl border border-stone-200/90 bg-white p-5 shadow-2xs">
                        <div className="mb-4 flex items-center justify-between border-b border-stone-100 pb-3">
                            <div className="flex items-center gap-2">
                                <DoorOpen className="h-4 w-4 text-[#B91C1C]" />
                                <h2 className="text-sm font-bold text-stone-900">
                                    Kamar Kosong (Siap Huni)
                                </h2>
                            </div>
                            <Link
                                href="/rooms"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] hover:underline"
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
                                        className="rounded-lg border border-stone-200 bg-[#FAF8F5] p-3.5"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-bold text-stone-900">
                                                Kamar {room.room_number}
                                            </span>
                                            <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                                Tersedia
                                            </span>
                                        </div>
                                        <p className="mt-1 text-xs text-stone-500">
                                            {room.type ?? 'Standar'}
                                        </p>
                                        <p className="mt-2 text-xs font-bold text-[#B91C1C]">
                                            {formatRupiah(room.price ?? 0)} / bulan
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-stone-200 bg-[#FAF8F5] py-10 text-center">
                                <DoorOpen className="mb-2 h-7 w-7 text-stone-300" />
                                <p className="text-xs font-semibold text-stone-600">
                                    Tidak ada data kamar kosong saat ini
                                </p>
                                <p className="mt-0.5 text-[11px] text-stone-400">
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
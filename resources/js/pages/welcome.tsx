import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    ArrowUpRight,
    BarChart3,
    Bell,
    Building2,
    Check,
    ChevronDown,
    Clock,
    CreditCard,
    DoorOpen,
    FileSpreadsheet,
    LayoutDashboard,
    Plus,
    Quote,
    Receipt,
    ShieldCheck,
    TrendingUp,
    Users,
    Wallet,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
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

interface PageProps {
    auth?: {
        user?: {
            id: number;
            name: string;
            email: string;
        } | null;
    };
    [key: string]: unknown;
}

const sampleRevenueData = [
    { month: 'Jul', total: 4200000 },
    { month: 'Agu', total: 5100000 },
    { month: 'Sep', total: 4850000 },
    { month: 'Okt', total: 5900000 },
    { month: 'Nov', total: 6350000 },
    { month: 'Des', total: 7200000 },
];

const sampleRecentInvoices = [
    {
        id: 1,
        invoice_number: 'INV-2026-014',
        tenant_name: 'Raka Pratama',
        room_number: 'A-01',
        amount: 1200000,
    },
    {
        id: 2,
        invoice_number: 'INV-2026-015',
        tenant_name: 'Nadia Putri',
        room_number: 'A-02',
        amount: 1350000,
    },
];

const sampleAvailableRooms = [
    {
        id: 1,
        room_number: 'B-03',
        type: 'Deluxe AC',
        price: 1500000,
    },
    {
        id: 2,
        room_number: 'B-05',
        type: 'Standar',
        price: 950000,
    },
];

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

const faqs = [
    {
        q: 'Apakah KostPilot cocok untuk kost skala kecil?',
        a: 'Sangat cocok. Anda dapat mulai mengelola mulai dari 5 kamar hingga ratusan unit kamar dalam beberapa properti sekaligus tanpa pengaturan yang rumit.',
    },
    {
        q: 'Bagaimana sistem pengingat tagihan otomatis bekerja?',
        a: 'Sistem akan menjadwalkan notifikasi tagihan secara otomatis menjelang tanggal jatuh tempo sehingga penghuni menerima pengingat tepat waktu tanpa perlu ditagih manual satu per satu.',
    },
    {
        q: 'Apakah penghuni juga mendapatkan akses akun sendiri?',
        a: 'Ya. Setiap penghuni memiliki akun khusus (role Tenant) untuk melihat rincian tagihan bulanan, status sewa kamar, serta mengunggah bukti pembayaran langsung dari aplikasi.',
    },
    {
        q: 'Bisakah laporan pemasukan bulanan diunduh ke PDF?',
        a: 'Bisa. Pemilik kost dapat memfilter rekap transaksi berdasarkan bulan dan tahun tertentu lalu mengekspornya menjadi dokumen PDF siap cetak dalam satu klik.',
    },
    {
        q: 'Apakah data properti dan transaksi saya aman?',
        a: 'Seluruh data disimpan secara terpusat di database terenkripsi dengan pembatasan hak akses berbasis peran (Role-Based Access Control) antara pemilik dan penghuni.',
    },
];

function Reveal({
    children,
    className = '',
    delay = 0,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.unobserve(el);
                }
            },
            { threshold: 0.12 },
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${delay}ms` }}
            className={`transition-all duration-700 ease-out will-change-transform ${
                visible
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-6 opacity-0'
            } ${className}`}
        >
            {children}
        </div>
    );
}

export default function Welcome() {
    const { auth } = usePage<PageProps>().props;
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const [scrolled, setScrolled] = useState(false);
    const [heroChartType, setHeroChartType] = useState<'bar' | 'area'>('bar');
    const [previewChartType, setPreviewChartType] = useState<'bar' | 'area'>(
        'bar',
    );

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 12);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const toggleFaq = (index: number) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    const scrollToSection = (id: string) => {
        const target = document.getElementById(id);
        if (!target) return;
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <>
            <Head title="KostPilot — Bisnis Kost Anda, Terkendali" />

            <div className="min-h-screen scroll-smooth bg-[#FAF8F5] text-stone-900 antialiased selection:bg-[#7F1D1D] selection:text-white">
                {/* 1. TOP NAVBAR */}
                <header
                    className={`sticky top-0 z-40 border-b transition-all duration-300 ${
                        scrolled
                            ? 'border-stone-200/90 bg-[#FAF8F5]/95 shadow-xs backdrop-blur-md'
                            : 'border-stone-200/50 bg-[#FAF8F5]/85 backdrop-blur-sm'
                    }`}
                >
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
                        <Link
                            href="/"
                            className="group flex items-center gap-2 transition"
                        >
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B91C1C] text-white shadow-xs transition-transform duration-200 group-hover:scale-105">
                                <Building2 className="h-4 w-4" />
                            </div>
                            <span className="text-base font-extrabold tracking-tight text-stone-900">
                                Kost<span className="text-[#B91C1C]">Pilot</span>
                            </span>
                        </Link>

                        <nav className="hidden items-center gap-7 text-xs font-medium text-stone-600 md:flex">
                            {[
                                { label: 'Fitur', id: 'fitur' },
                                { label: 'Dashboard', id: 'dashboard-preview' },
                                { label: 'Cara Kerja', id: 'cara-kerja' },
                                { label: 'Harga', id: 'harga' },
                                { label: 'FAQ', id: 'faq' },
                            ].map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => scrollToSection(item.id)}
                                    className="relative cursor-pointer py-1 transition after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-[#B91C1C] after:transition-all after:duration-200 hover:text-[#B91C1C] hover:after:w-full"
                                >
                                    {item.label}
                                </button>
                            ))}
                        </nav>

                        <div className="flex items-center gap-3">
                            {auth?.user ? (
                                <Link
                                    href="/dashboard"
                                    className="group inline-flex items-center gap-1.5 rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:bg-[#991B1B] hover:shadow-md active:translate-y-0"
                                >
                                    <LayoutDashboard className="h-3.5 w-3.5" />
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="rounded-lg px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-200/50 hover:text-stone-900"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:bg-[#991B1B] hover:shadow-md active:translate-y-0"
                                    >
                                        Mulai Gratis
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* 2. HERO SECTION */}
                <section
                    id="home"
                    className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 pt-16 pb-20 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-24"
                >
                    {/* Left Copy */}
                    <Reveal className="space-y-6 lg:col-span-6">
                        <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50/80 px-3 py-1 text-[11px] font-semibold text-[#B91C1C]">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B91C1C]" />
                            Platform Manajemen Kost Modern
                        </div>

                        <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight text-stone-900 sm:text-5xl lg:text-[3.75rem]">
                            Bisnis Kost Anda,
                            <br />
                            <span className="text-[#B91C1C]">Terkendali.</span>
                        </h1>

                        <p className="max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base">
                            Berhenti mengelola kost Anda dengan spreadsheet dan pesan
                            WhatsApp tanpa akhir. Kelola anak kost, pembayaran, kamar,
                            dan laporan dalam satu platform sederhana.
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <Link
                                href={auth?.user ? '/dashboard' : '/register'}
                                className="group inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-3 text-xs font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#991B1B] hover:shadow-md active:translate-y-0"
                            >
                                {auth?.user
                                    ? 'Buka Ruang Kerja'
                                    : 'Coba Gratis Sekarang'}
                                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                            </Link>
                            <button
                                type="button"
                                onClick={() =>
                                    scrollToSection('dashboard-preview')
                                }
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-3 text-xs font-semibold text-stone-700 transition duration-200 hover:-translate-y-0.5 hover:border-stone-400 hover:bg-stone-50"
                            >
                                Lihat Demo Dashboard
                            </button>
                        </div>

                        <div className="flex items-center gap-3 pt-2">
                            <div className="flex -space-x-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-stone-800 text-[10px] font-semibold text-white">
                                    AR
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-[#B91C1C] text-[10px] font-semibold text-white">
                                    DS
                                </span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-amber-600 text-[10px] font-semibold text-white">
                                    NW
                                </span>
                            </div>
                            <p className="text-xs text-stone-600 sm:text-sm">
                                Dipercaya oleh{' '}
                                <strong className="font-semibold text-stone-900">
                                    1.200+ pemilik kost
                                </strong>{' '}
                                di seluruh Indonesia
                            </p>
                        </div>
                    </Reveal>

                    {/* Right Hero Dashboard Mockup (Mirrors OwnerDashboard) */}
                    <Reveal delay={120} className="relative lg:col-span-6">
                        <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-4 shadow-[0_24px_60px_-15px_rgba(28,25,23,0.12)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_70px_-15px_rgba(28,25,23,0.18)] sm:p-5">
                            {/* Browser Top Bar */}
                            <div className="mb-3 flex items-center justify-between border-b border-stone-100 pb-2.5">
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                                    <span className="ml-2 text-[11px] font-medium text-stone-400">
                                        kostpilot.id/dashboard
                                    </span>
                                </div>
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                    ● Online
                                </span>
                            </div>

                            {/* Mini Owner Hero Banner */}
                            <div className="rounded-xl bg-[#1C1917] p-3.5 text-white">
                                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-medium text-white/80">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                    Panel Pemilik Kost • Owner
                                </div>
                                <p className="mt-1.5 text-sm font-extrabold tracking-tight">
                                    Ringkasan Operasional Kost
                                </p>
                                <p className="text-[10px] text-white/70">
                                    Pantau hunian kamar, penghuni aktif, tagihan, dan pemasukan bulan ini.
                                </p>
                            </div>

                            {/* Mini 4 KPI Stat Cards */}
                            <div className="mt-3 grid grid-cols-2 gap-2.5">
                                <div className="rounded-lg border border-stone-200 bg-white p-2.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-semibold text-stone-500">
                                            Okupansi Kamar
                                        </span>
                                        <Building2 className="h-3.5 w-3.5 text-[#B91C1C]" />
                                    </div>
                                    <div className="mt-1 flex items-baseline gap-1.5">
                                        <span className="text-sm font-extrabold text-stone-900">
                                            10/12
                                        </span>
                                        <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                                            83%
                                        </span>
                                    </div>
                                    <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-stone-100">
                                        <div
                                            style={{ width: '83%' }}
                                            className="h-full rounded-full bg-[#B91C1C]"
                                        />
                                    </div>
                                </div>

                                <div className="rounded-lg border border-stone-200 bg-white p-2.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-semibold text-stone-500">
                                            Penghuni Aktif
                                        </span>
                                        <Users className="h-3.5 w-3.5 text-stone-600" />
                                    </div>
                                    <p className="mt-1 text-sm font-extrabold text-stone-900">
                                        10
                                    </p>
                                    <p className="text-[9px] text-stone-400">
                                        Kontrak berjalan
                                    </p>
                                </div>

                                <div className="rounded-lg border border-stone-200 bg-white p-2.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-semibold text-stone-500">
                                            Tagihan Belum Lunas
                                        </span>
                                        <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                                    </div>
                                    <p className="mt-1 text-sm font-extrabold text-amber-700">
                                        2
                                    </p>
                                    <p className="text-[9px] text-stone-400">
                                        Menunggu verifikasi
                                    </p>
                                </div>

                                <div className="rounded-lg border border-stone-200 bg-white p-2.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-semibold text-stone-500">
                                            Pemasukan Bulan Ini
                                        </span>
                                        <Wallet className="h-3.5 w-3.5 text-emerald-600" />
                                    </div>
                                    <p className="mt-1 text-sm font-extrabold text-emerald-700">
                                        Rp 7.200.000
                                    </p>
                                    <p className="text-[9px] text-stone-400">
                                        Terverifikasi
                                    </p>
                                </div>
                            </div>

                            {/* Mini Interactive Recharts Card */}
                            <div className="mt-3 rounded-lg border border-stone-200 bg-white p-3">
                                <div className="mb-2 flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-1.5">
                                        <BarChart3 className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        <span className="text-[11px] font-bold text-stone-900">
                                            Grafik Pemasukan Bulanan
                                        </span>
                                    </div>
                                    <div className="inline-flex rounded-md border border-stone-200 bg-stone-50 p-0.5">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setHeroChartType('bar')
                                            }
                                            className={`cursor-pointer rounded px-2 py-0.5 text-[9px] font-semibold transition ${
                                                heroChartType === 'bar'
                                                    ? 'bg-white text-[#B91C1C] shadow-2xs'
                                                    : 'text-stone-500 hover:text-stone-800'
                                            }`}
                                        >
                                            Batang
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setHeroChartType('area')
                                            }
                                            className={`cursor-pointer rounded px-2 py-0.5 text-[9px] font-semibold transition ${
                                                heroChartType === 'area'
                                                    ? 'bg-white text-[#B91C1C] shadow-2xs'
                                                    : 'text-stone-500 hover:text-stone-800'
                                            }`}
                                        >
                                            Area
                                        </button>
                                    </div>
                                </div>

                                <div className="h-32 w-full">
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        {heroChartType === 'bar' ? (
                                            <BarChart
                                                data={sampleRevenueData}
                                                margin={{
                                                    top: 4,
                                                    right: 4,
                                                    left: -18,
                                                    bottom: 0,
                                                }}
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
                                                    tick={{
                                                        fill: '#78716C',
                                                        fontSize: 10,
                                                    }}
                                                />
                                                <YAxis
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{
                                                        fill: '#78716C',
                                                        fontSize: 9,
                                                    }}
                                                    tickFormatter={(v) =>
                                                        `${(v / 1_000_000).toFixed(0)}jt`
                                                    }
                                                />
                                                <Tooltip
                                                    cursor={{
                                                        fill: '#FEF2F2',
                                                    }}
                                                    formatter={(value) => [
                                                        formatRupiah(
                                                            Number(value ?? 0),
                                                        ),
                                                        'Pemasukan',
                                                    ]}
                                                    contentStyle={{
                                                        borderRadius: '8px',
                                                        border: '1px solid #E7E5E4',
                                                        fontSize: '11px',
                                                    }}
                                                />
                                                <Bar
                                                    dataKey="total"
                                                    fill="#B91C1C"
                                                    radius={[4, 4, 0, 0]}
                                                    maxBarSize={26}
                                                />
                                            </BarChart>
                                        ) : (
                                            <AreaChart
                                                data={sampleRevenueData}
                                                margin={{
                                                    top: 4,
                                                    right: 4,
                                                    left: -18,
                                                    bottom: 0,
                                                }}
                                            >
                                                <defs>
                                                    <linearGradient
                                                        id="heroKostPilotRed"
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
                                                    tick={{
                                                        fill: '#78716C',
                                                        fontSize: 10,
                                                    }}
                                                />
                                                <YAxis
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{
                                                        fill: '#78716C',
                                                        fontSize: 9,
                                                    }}
                                                    tickFormatter={(v) =>
                                                        `${(v / 1_000_000).toFixed(0)}jt`
                                                    }
                                                />
                                                <Tooltip
                                                    formatter={(value) => [
                                                        formatRupiah(
                                                            Number(value ?? 0),
                                                        ),
                                                        'Pemasukan',
                                                    ]}
                                                    contentStyle={{
                                                        borderRadius: '8px',
                                                        border: '1px solid #E7E5E4',
                                                        fontSize: '11px',
                                                    }}
                                                />
                                                <Area
                                                    type="monotone"
                                                    dataKey="total"
                                                    stroke="#B91C1C"
                                                    strokeWidth={2}
                                                    fillOpacity={1}
                                                    fill="url(#heroKostPilotRed)"
                                                />
                                            </AreaChart>
                                        )}
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </Reveal>
                </section>

                {/* 3. DARK MAROON METRICS STRIP */}
                <section className="bg-[#6D1212] py-12 text-white">
                    <Reveal className="mx-auto max-w-6xl px-6">
                        <div className="grid grid-cols-2 gap-8 border-b border-white/15 pb-8 sm:grid-cols-5">
                            <div className="col-span-2 sm:col-span-1">
                                <p className="text-2xl font-extrabold tracking-tight">
                                    1,200+
                                </p>
                                <p className="mt-1 text-xs text-red-200">
                                    Properti Kost Aktif
                                </p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">18.400+</p>
                                <p className="mt-1 text-xs text-red-200">
                                    Kamar Terkelola
                                </p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">Rp 42M+</p>
                                <p className="mt-1 text-xs text-red-200">
                                    Transaksi Tercatat
                                </p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">99.9%</p>
                                <p className="mt-1 text-xs text-red-200">
                                    Uptime Sistem
                                </p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">4.9/5</p>
                                <p className="mt-1 text-xs text-red-200">
                                    Rating Pemilik
                                </p>
                            </div>
                        </div>

                        <p className="mt-6 text-xs text-red-200/90">
                            Digunakan oleh pengelola kost eksklusif, rumah kost
                            mahasiswa, hingga kontrakan modern di berbagai kota.
                        </p>
                    </Reveal>
                </section>

                {/* 4. BENTO GRID FEATURES */}
                <section
                    id="fitur"
                    className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20"
                >
                    <Reveal className="max-w-xl">
                        <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                            Fitur Lengkap
                        </span>
                        <h2 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-stone-900 sm:text-4xl">
                            Semua yang Anda butuhkan untuk mengelola kost.
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-stone-600">
                            Tinggalkan pencatatan manual di buku atau spreadsheet
                            yang rawan selisih. Pantau seluruh operasional dalam
                            satu tempat.
                        </p>
                    </Reveal>

                    <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
                        {/* Card 1 */}
                        <Reveal delay={60}>
                            <div className="h-full rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-md">
                                <div className="mb-3 flex items-center gap-2.5">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#B91C1C]">
                                        <DoorOpen className="h-4 w-4" />
                                    </div>
                                    <h3 className="text-sm font-bold text-stone-900">
                                        Manajemen Kamar & Blok
                                    </h3>
                                </div>
                                <p className="text-xs leading-relaxed text-stone-600">
                                    Pantau status setiap kamar (terisi, kosong,
                                    atau perbaikan) beserta tarif sewa dan
                                    fasilitas tambahannya.
                                </p>
                                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
                                    <div className="rounded-md bg-[#B91C1C] py-2 text-white transition hover:scale-[1.03]">
                                        A-01 Terisi
                                    </div>
                                    <div className="rounded-md bg-amber-300 py-2 text-stone-900 transition hover:scale-[1.03]">
                                        A-02 Jatuh Tempo
                                    </div>
                                    <div className="rounded-md bg-red-400 py-2 text-white transition hover:scale-[1.03]">
                                        A-03 Terisi
                                    </div>
                                    <div className="rounded-md bg-[#7F1D1D] py-2 text-white transition hover:scale-[1.03]">
                                        B-01 Terisi
                                    </div>
                                    <div className="rounded-md bg-[#DC2626] py-2 text-white transition hover:scale-[1.03]">
                                        B-02 Terisi
                                    </div>
                                    <div className="rounded-md bg-amber-200 py-2 text-stone-900 transition hover:scale-[1.03]">
                                        B-03 Kosong
                                    </div>
                                </div>
                            </div>
                        </Reveal>

                        {/* Card 2 */}
                        <Reveal delay={120}>
                            <div className="h-full rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-md">
                                <div className="mb-3 flex items-center gap-2.5">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#B91C1C]">
                                        <Users className="h-4 w-4" />
                                    </div>
                                    <h3 className="text-sm font-bold text-stone-900">
                                        Database Penghuni & Kontrak
                                    </h3>
                                </div>
                                <p className="text-xs leading-relaxed text-stone-600">
                                    Simpan identitas penghuni, nomor WhatsApp,
                                    tanggal masuk, serta durasi kontrak sewa
                                    secara terstruktur.
                                </p>
                                <div className="mt-4 divide-y divide-stone-100 rounded-xl border border-stone-100 px-3">
                                    <div className="flex items-center justify-between py-2.5 text-xs">
                                        <span className="font-semibold text-stone-800">
                                            Lionel Messi • Kamar M-10
                                        </span>
                                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                            Aktif
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between py-2.5 text-xs">
                                        <span className="font-semibold text-stone-800">
                                            Cristiano Ronaldo • Kamar R-7
                                        </span>
                                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                            Aktif
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Reveal>

                        {/* Card 3 */}
                        <Reveal delay={180}>
                            <div className="h-full rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-md">
                                <div className="mb-3 flex items-center gap-2.5">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#B91C1C]">
                                        <FileSpreadsheet className="h-4 w-4" />
                                    </div>
                                    <h3 className="text-sm font-bold text-stone-900">
                                        Laporan Keuangan & Ekspor PDF
                                    </h3>
                                </div>
                                <p className="text-xs leading-relaxed text-stone-600">
                                    Rekap pemasukan bulanan otomatis dari seluruh
                                    pembayaran terverifikasi dan unduh laporan
                                    PDF dalam satu klik.
                                </p>
                                <div className="mt-4 space-y-2 rounded-xl bg-stone-50 p-3 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-stone-500">
                                            Sewa Kamar
                                        </span>
                                        <span className="font-bold text-stone-900">
                                            Rp 24.500.000
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-stone-500">
                                            Fasilitas Tambahan
                                        </span>
                                        <span className="font-bold text-stone-900">
                                            Rp 3.900.000
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Reveal>

                        {/* Card 4 */}
                        <Reveal delay={240}>
                            <div className="h-full rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:shadow-md">
                                <div className="mb-3 flex items-center gap-2.5">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#B91C1C]">
                                        <Bell className="h-4 w-4" />
                                    </div>
                                    <h3 className="text-sm font-bold text-stone-900">
                                        Notifikasi Pengingat Otomatis
                                    </h3>
                                </div>
                                <p className="text-xs leading-relaxed text-stone-600">
                                    Sistem antrean otomatis mengirimkan pengingat
                                    sebelum jatuh tempo dan konfirmasi setelah
                                    pembayaran diverifikasi.
                                </p>
                                <div className="mt-4 flex items-center justify-between rounded-xl border border-red-100 bg-red-50/60 p-3 text-xs">
                                    <span className="font-medium text-stone-800">
                                        INV-2026-014 • Jatuh tempo besok
                                    </span>
                                    <span className="font-bold text-[#B91C1C]">
                                        Terkirim
                                    </span>
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </section>

                {/* 5. DARK MAROON FULL DASHBOARD SHOWCASE (Mirrors OwnerDashboard) */}
                <section
                    id="dashboard-preview"
                    className="scroll-mt-16 bg-[#5C0F0F] py-20 text-white"
                >
                    <div className="mx-auto max-w-6xl px-6">
                        <Reveal className="max-w-lg">
                            <span className="text-[11px] font-bold tracking-wider text-red-300 uppercase">
                                Tampilan Terpadu
                            </span>
                            <h2 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
                                Satu dashboard.
                                <br />
                                Kontrol penuh.
                            </h2>
                            <p className="mt-3 text-sm leading-relaxed text-red-100/85">
                                Lihat ringkasan okupansi kamar, tagihan berjalan,
                                grafik pemasukan bulanan interaktif, serta kamar
                                siap huni dalam satu layar yang bersih.
                            </p>
                            <div className="mt-5">
                                <Link
                                    href={auth?.user ? '/dashboard' : '/login'}
                                    className="group inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2.5 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#B91C1C] hover:shadow-lg"
                                >
                                    Masuk ke Dashboard
                                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                </Link>
                            </div>
                        </Reveal>

                        {/* Large White Dashboard Mockup Matching owner.tsx */}
                        <Reveal delay={120}>
                            <div className="mt-10 space-y-5 rounded-2xl border border-white/15 bg-stone-50 p-4 text-stone-900 shadow-2xl sm:p-6">
                                {/* Browser Chrome */}
                                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-3">
                                    <div className="flex items-center gap-2">
                                        <span className="h-3 w-3 rounded-full bg-red-400" />
                                        <span className="h-3 w-3 rounded-full bg-amber-400" />
                                        <span className="h-3 w-3 rounded-full bg-emerald-400" />
                                        <span className="ml-2 text-xs font-semibold text-stone-500">
                                            kostpilot.id/dashboard
                                        </span>
                                    </div>
                                    <span className="rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-600 shadow-2xs ring-1 ring-stone-200">
                                        Tampilan Owner Dashboard
                                    </span>
                                </div>

                                {/* Hero Banner */}
                                <div className="rounded-2xl bg-[#1C1917] p-5 text-white shadow-sm sm:p-6">
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                        <div>
                                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-0.5 text-[11px] font-medium text-white/80">
                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                                Panel Pemilik Kost • Owner
                                            </div>
                                            <h3 className="mt-2 text-lg font-extrabold tracking-tight sm:text-xl">
                                                Ringkasan Operasional Kost
                                            </h3>
                                            <p className="mt-1 text-xs text-white/75">
                                                Pantau tingkat hunian kamar,
                                                penghuni aktif, tagihan berjalan,
                                                dan pemasukan bulan ini.
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white">
                                                <Plus className="h-3.5 w-3.5" />
                                                Kelola Fasilitas
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-stone-900">
                                                <FileSpreadsheet className="h-3.5 w-3.5" />
                                                Laporan PDF
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* 4 KPI Stat Cards */}
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-stone-500">
                                                Okupansi Kamar
                                            </span>
                                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#B91C1C]">
                                                <Building2 className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <div className="mt-3 flex items-baseline gap-2">
                                            <span className="text-xl font-extrabold">
                                                10/12
                                            </span>
                                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                                83% terisi
                                            </span>
                                        </div>
                                        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-stone-100">
                                            <div
                                                style={{ width: '83%' }}
                                                className="h-full rounded-full bg-[#B91C1C]"
                                            />
                                        </div>
                                        <p className="mt-2 text-[11px] text-stone-500">
                                            2 kamar tersedia saat ini
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-stone-500">
                                                Penghuni Aktif
                                            </span>
                                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-700">
                                                <Users className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <p className="mt-3 text-xl font-extrabold">
                                            10
                                        </p>
                                        <p className="mt-4 text-[11px] text-stone-500">
                                            Kontrak sewa sedang berjalan
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-stone-500">
                                                Tagihan Belum Lunas
                                            </span>
                                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                                                <AlertCircle className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <p className="mt-3 text-xl font-extrabold text-amber-700">
                                            2
                                        </p>
                                        <p className="mt-4 text-[11px] text-stone-500">
                                            Menunggu pembayaran / verifikasi
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-2xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-stone-500">
                                                Pemasukan Bulan Ini
                                            </span>
                                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                                <Wallet className="h-4 w-4" />
                                            </div>
                                        </div>
                                        <p className="mt-3 text-xl font-extrabold text-emerald-700">
                                            Rp 7.200.000
                                        </p>
                                        <p className="mt-4 text-[11px] text-stone-500">
                                            Total pembayaran terverifikasi
                                        </p>
                                    </div>
                                </div>

                                {/* Interactive Revenue Chart Card */}
                                <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-2xs">
                                    <div className="mb-4 flex flex-col justify-between gap-3 border-b border-stone-100 pb-3 sm:flex-row sm:items-center">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <BarChart3 className="h-4 w-4 text-[#B91C1C]" />
                                                <h4 className="text-sm font-bold text-stone-900">
                                                    Grafik Pemasukan Bulanan
                                                </h4>
                                                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                                    Contoh Data
                                                </span>
                                            </div>
                                            <p className="mt-0.5 text-xs text-stone-500">
                                                Arahkan kursor ke grafik untuk
                                                melihat nominal pemasukan per
                                                bulan.
                                            </p>
                                        </div>

                                        <div className="inline-flex rounded-lg border border-stone-200 bg-stone-50 p-1">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPreviewChartType('bar')
                                                }
                                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition ${
                                                    previewChartType === 'bar'
                                                        ? 'bg-white text-[#B91C1C] shadow-2xs'
                                                        : 'text-stone-500 hover:text-stone-800'
                                                }`}
                                            >
                                                <BarChart3 className="h-3.5 w-3.5" />
                                                Batang
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPreviewChartType('area')
                                                }
                                                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition ${
                                                    previewChartType === 'area'
                                                        ? 'bg-white text-[#B91C1C] shadow-2xs'
                                                        : 'text-stone-500 hover:text-stone-800'
                                                }`}
                                            >
                                                <TrendingUp className="h-3.5 w-3.5" />
                                                Area
                                            </button>
                                        </div>
                                    </div>

                                    <div className="h-64 w-full">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            {previewChartType === 'bar' ? (
                                                <BarChart
                                                    data={sampleRevenueData}
                                                    margin={{
                                                        top: 8,
                                                        right: 8,
                                                        left: 0,
                                                        bottom: 0,
                                                    }}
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
                                                        tick={{
                                                            fill: '#78716C',
                                                            fontSize: 12,
                                                        }}
                                                    />
                                                    <YAxis
                                                        axisLine={false}
                                                        tickLine={false}
                                                        tick={{
                                                            fill: '#78716C',
                                                            fontSize: 11,
                                                        }}
                                                        tickFormatter={
                                                            formatShortRupiah
                                                        }
                                                        width={68}
                                                    />
                                                    <Tooltip
                                                        cursor={{
                                                            fill: '#FEF2F2',
                                                        }}
                                                        formatter={(value) => [
                                                            formatRupiah(
                                                                Number(
                                                                    value ?? 0,
                                                                ),
                                                            ),
                                                            'Pemasukan',
                                                        ]}
                                                        contentStyle={{
                                                            borderRadius:
                                                                '10px',
                                                            border: '1px solid #E7E5E4',
                                                            boxShadow:
                                                                '0 8px 20px rgba(0,0,0,0.08)',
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
                                                    data={sampleRevenueData}
                                                    margin={{
                                                        top: 8,
                                                        right: 8,
                                                        left: 0,
                                                        bottom: 0,
                                                    }}
                                                >
                                                    <defs>
                                                        <linearGradient
                                                            id="previewKostPilotRed"
                                                            x1="0"
                                                            y1="0"
                                                            x2="0"
                                                            y2="1"
                                                        >
                                                            <stop
                                                                offset="5%"
                                                                stopColor="#B91C1C"
                                                                stopOpacity={
                                                                    0.28
                                                                }
                                                            />
                                                            <stop
                                                                offset="95%"
                                                                stopColor="#B91C1C"
                                                                stopOpacity={
                                                                    0.02
                                                                }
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
                                                        tick={{
                                                            fill: '#78716C',
                                                            fontSize: 12,
                                                        }}
                                                    />
                                                    <YAxis
                                                        axisLine={false}
                                                        tickLine={false}
                                                        tick={{
                                                            fill: '#78716C',
                                                            fontSize: 11,
                                                        }}
                                                        tickFormatter={
                                                            formatShortRupiah
                                                        }
                                                        width={68}
                                                    />
                                                    <Tooltip
                                                        formatter={(value) => [
                                                            formatRupiah(
                                                                Number(
                                                                    value ?? 0,
                                                                ),
                                                            ),
                                                            'Pemasukan',
                                                        ]}
                                                        contentStyle={{
                                                            borderRadius:
                                                                '10px',
                                                            border: '1px solid #E7E5E4',
                                                            boxShadow:
                                                                '0 8px 20px rgba(0,0,0,0.08)',
                                                            fontSize: '12px',
                                                        }}
                                                    />
                                                    <Area
                                                        type="monotone"
                                                        dataKey="total"
                                                        stroke="#B91C1C"
                                                        strokeWidth={2.5}
                                                        fillOpacity={1}
                                                        fill="url(#previewKostPilotRed)"
                                                    />
                                                </AreaChart>
                                            )}
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Bottom Two Columns */}
                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                                    {/* Tagihan Terbaru */}
                                    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-2xs">
                                        <div className="mb-3 flex items-center justify-between border-b border-stone-100 pb-2.5">
                                            <div className="flex items-center gap-2">
                                                <Receipt className="h-4 w-4 text-[#B91C1C]" />
                                                <h4 className="text-sm font-bold">
                                                    Tagihan Terbaru
                                                </h4>
                                            </div>
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C]">
                                                Lihat semua
                                                <ArrowUpRight className="h-3.5 w-3.5" />
                                            </span>
                                        </div>
                                        <div className="divide-y divide-stone-100">
                                            {sampleRecentInvoices.map((inv) => (
                                                <div
                                                    key={inv.id}
                                                    className="flex items-center justify-between py-2.5 text-xs sm:text-sm"
                                                >
                                                    <div>
                                                        <p className="font-semibold">
                                                            {inv.invoice_number}
                                                        </p>
                                                        <p className="text-xs text-stone-500">
                                                            {inv.tenant_name} •
                                                            Kamar{' '}
                                                            {inv.room_number}
                                                        </p>
                                                    </div>
                                                    <span className="font-bold">
                                                        {formatRupiah(
                                                            inv.amount,
                                                        )}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Kamar Kosong */}
                                    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-2xs">
                                        <div className="mb-3 flex items-center justify-between border-b border-stone-100 pb-2.5">
                                            <div className="flex items-center gap-2">
                                                <DoorOpen className="h-4 w-4 text-[#B91C1C]" />
                                                <h4 className="text-sm font-bold">
                                                    Kamar Kosong (Siap Huni)
                                                </h4>
                                            </div>
                                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C]">
                                                Kelola kamar
                                                <ArrowUpRight className="h-3.5 w-3.5" />
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            {sampleAvailableRooms.map(
                                                (room) => (
                                                    <div
                                                        key={room.id}
                                                        className="rounded-lg border border-stone-200 bg-stone-50 p-3"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs font-bold sm:text-sm">
                                                                Kamar{' '}
                                                                {
                                                                    room.room_number
                                                                }
                                                            </span>
                                                            <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                                                Tersedia
                                                            </span>
                                                        </div>
                                                        <p className="mt-1 text-xs text-stone-500">
                                                            {room.type}
                                                        </p>
                                                        <p className="mt-1.5 text-xs font-bold text-[#B91C1C]">
                                                            {formatRupiah(
                                                                room.price,
                                                            )}{' '}
                                                            / bulan
                                                        </p>
                                                    </div>
                                                ),
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Reveal>
                    </div>
                </section>

                {/* 6. THREE SIMPLE STEPS */}
                <section
                    id="cara-kerja"
                    className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20 text-center"
                >
                    <Reveal>
                        <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                            Cara Kerja
                        </span>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
                            Aktif dalam tiga langkah sederhana.
                        </h2>
                        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-stone-600 sm:text-sm">
                            Mulai digitalisasi operasional kost Anda dalam
                            hitungan menit tanpa instalasi rumit.
                        </p>
                    </Reveal>

                    <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
                        <Reveal
                            delay={60}
                            className="group flex flex-col items-center"
                        >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-[#B91C1C] transition duration-200 group-hover:-translate-y-1 group-hover:bg-[#B91C1C] group-hover:text-white">
                                <Building2 className="h-5 w-5" />
                            </div>
                            <span className="mt-4 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#B91C1C] text-[10px] font-bold text-white">
                                1
                            </span>
                            <h3 className="mt-2.5 text-sm font-bold text-stone-900">
                                Daftarkan Properti & Kamar
                            </h3>
                            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-stone-600">
                                Tambahkan daftar kamar, fasilitas tambahan, dan
                                harga sewa per bulan sesuai tipe kamar.
                            </p>
                        </Reveal>

                        <Reveal
                            delay={140}
                            className="group flex flex-col items-center"
                        >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-[#B91C1C] transition duration-200 group-hover:-translate-y-1 group-hover:bg-[#B91C1C] group-hover:text-white">
                                <Users className="h-5 w-5" />
                            </div>
                            <span className="mt-4 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#B91C1C] text-[10px] font-bold text-white">
                                2
                            </span>
                            <h3 className="mt-2.5 text-sm font-bold text-stone-900">
                                Tambahkan Kontrak Penghuni
                            </h3>
                            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-stone-600">
                                Hubungkan penghuni ke unit kamar yang ditempati
                                dan atur jadwal tagihan rutinnya.
                            </p>
                        </Reveal>

                        <Reveal
                            delay={220}
                            className="group flex flex-col items-center"
                        >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-[#B91C1C] transition duration-200 group-hover:-translate-y-1 group-hover:bg-[#B91C1C] group-hover:text-white">
                                <CreditCard className="h-5 w-5" />
                            </div>
                            <span className="mt-4 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#B91C1C] text-[10px] font-bold text-white">
                                3
                            </span>
                            <h3 className="mt-2.5 text-sm font-bold text-stone-900">
                                Pantau Bayar & Unduh PDF
                            </h3>
                            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-stone-600">
                                Verifikasi bukti transfer penghuni dan cetak
                                laporan pemasukan bulanan kapan saja.
                            </p>
                        </Reveal>
                    </div>
                </section>

                {/* 7. WARM BEIGE BENEFITS & 12 JAM METRIC */}
                <section className="bg-[#EFE5CE] py-20">
                    <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
                        <Reveal className="space-y-5 lg:col-span-5">
                            <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                                Efisiensi Nyata
                            </span>
                            <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-stone-900">
                                Kenapa pemilik kost beralih ke KostPilot.
                            </h2>
                            <p className="text-xs leading-relaxed text-stone-700 sm:text-sm">
                                Mengurangi pekerjaan administratif berulang
                                sehingga Anda bisa fokus mengembangkan kualitas
                                dan okupansi properti.
                            </p>

                            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
                                <div className="flex items-center gap-3">
                                    <Clock className="h-6 w-6 text-[#B91C1C]" />
                                    <span className="text-3xl font-extrabold text-stone-900">
                                        12 jam
                                    </span>
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-stone-600">
                                    Rata-rata waktu administrasi bulanan yang
                                    berhasil dihemat oleh pemilik kost setelah
                                    beralih dari rekap manual.
                                </p>
                            </div>
                        </Reveal>

                        <div className="space-y-3.5 lg:col-span-7">
                            {[
                                {
                                    title: 'Anti Lupa Tagihan Bulanan',
                                    desc: 'Pengingat jatuh tempo dikirim otomatis ke notifikasi penghuni.',
                                },
                                {
                                    title: 'Transparansi Pembayaran',
                                    desc: 'Setiap bukti transfer tercatat rapi lengkap dengan tanggal verifikasi.',
                                },
                                {
                                    title: 'Laporan PDF Siap Pakai',
                                    desc: 'Tidak perlu menyusun ulang tabel keuangan di akhir bulan.',
                                },
                                {
                                    title: 'Akses Multi-Peran Aman',
                                    desc: 'Pemilik dan penghuni memiliki halaman kerja masing-masing.',
                                },
                                {
                                    title: 'Pantau dari Perangkat Mana Saja',
                                    desc: 'Tampilan responsif nyaman dibuka di laptop maupun ponsel.',
                                },
                            ].map((item, index) => (
                                <Reveal key={index} delay={index * 60}>
                                    <div className="flex items-start gap-3.5 rounded-xl border border-stone-300/60 bg-[#F7F1E3] p-4 transition duration-200 hover:translate-x-1 hover:border-[#B91C1C]/30 hover:bg-white">
                                        <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#B91C1C] text-white">
                                            <Check className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <h3 className="text-xs font-bold text-stone-900 sm:text-sm">
                                                {item.title}
                                            </h3>
                                            <p className="mt-0.5 text-xs text-stone-600">
                                                {item.desc}
                                            </p>
                                        </div>
                                    </div>
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>

                {/* 8. PRICING CARDS */}
                <section
                    id="harga"
                    className="mx-auto max-w-6xl scroll-mt-20 px-6 py-20"
                >
                    <Reveal className="text-center">
                        <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                            Paket Berlangganan
                        </span>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
                            Harga sederhana yang tumbuh bersama Anda.
                        </h2>
                        <p className="mx-auto mt-2 max-w-md text-xs text-stone-600 sm:text-sm">
                            Pilih paket sesuai jumlah kamar kost yang Anda
                            kelola saat ini.
                        </p>
                    </Reveal>

                    <div className="mt-12 grid grid-cols-1 items-center gap-6 md:grid-cols-3">
                        {/* Starter */}
                        <Reveal delay={60}>
                            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs transition duration-300 hover:-translate-y-1 hover:shadow-md">
                                <p className="text-xs font-bold text-stone-500">
                                    Starter
                                </p>
                                <p className="mt-2 text-2xl font-extrabold text-stone-900">
                                    Rp 149.000
                                    <span className="text-xs font-normal text-stone-500">
                                        /bln
                                    </span>
                                </p>
                                <p className="mt-1 text-xs text-stone-500">
                                    Ideal untuk kost hingga 15 kamar
                                </p>

                                <ul className="mt-5 space-y-2.5 border-t border-stone-100 pt-5 text-xs text-stone-600">
                                    <li className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        Maksimal 15 unit kamar
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        Manajemen tagihan & bukti bayar
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        Ekspor laporan bulanan PDF
                                    </li>
                                </ul>

                                <Link
                                    href="/register"
                                    className="mt-6 block w-full rounded-lg border border-stone-300 py-2.5 text-center text-xs font-semibold text-stone-800 transition hover:bg-stone-50"
                                >
                                    Pilih Starter
                                </Link>
                            </div>
                        </Reveal>

                        {/* Pro (Highlighted) */}
                        <Reveal delay={140}>
                            <div className="relative rounded-2xl border-2 border-[#B91C1C] bg-white p-7 shadow-xl transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
                                <span className="absolute -top-3 right-5 rounded-full bg-[#B91C1C] px-3 py-0.5 text-[10px] font-bold text-white">
                                    Terpopuler
                                </span>
                                <p className="text-xs font-bold text-[#B91C1C]">
                                    Pro
                                </p>
                                <p className="mt-2 text-3xl font-extrabold text-stone-900">
                                    Rp 299.000
                                    <span className="text-xs font-normal text-stone-500">
                                        /bln
                                    </span>
                                </p>
                                <p className="mt-1 text-xs text-stone-500">
                                    Untuk kost berkembang hingga 50 kamar
                                </p>

                                <ul className="mt-5 space-y-2.5 border-t border-stone-100 pt-5 text-xs text-stone-700">
                                    <li className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        Hingga 50 unit kamar
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        Pengingat jatuh tempo otomatis (Queue)
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        Manajemen fasilitas tambahan
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        Laporan PDF & analitik lengkap
                                    </li>
                                </ul>

                                <Link
                                    href="/register"
                                    className="mt-6 block w-full rounded-lg bg-[#B91C1C] py-2.5 text-center text-xs font-semibold text-white shadow-xs transition hover:bg-[#991B1B]"
                                >
                                    Mulai dengan Pro
                                </Link>
                            </div>
                        </Reveal>

                        {/* Scale */}
                        <Reveal delay={220}>
                            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs transition duration-300 hover:-translate-y-1 hover:shadow-md">
                                <p className="text-xs font-bold text-stone-500">
                                    Scale
                                </p>
                                <p className="mt-2 text-2xl font-extrabold text-stone-900">
                                    Rp 599.000
                                    <span className="text-xs font-normal text-stone-500">
                                        /bln
                                    </span>
                                </p>
                                <p className="mt-1 text-xs text-stone-500">
                                    Untuk jaringan kost multi-lokasi
                                </p>

                                <ul className="mt-5 space-y-2.5 border-t border-stone-100 pt-5 text-xs text-stone-600">
                                    <li className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        Unit kamar tanpa batas
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        Multi-properti & multi-admin
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <Check className="h-3.5 w-3.5 text-[#B91C1C]" />
                                        Dukungan prioritas 24/7
                                    </li>
                                </ul>

                                <Link
                                    href="/register"
                                    className="mt-6 block w-full rounded-lg border border-stone-300 py-2.5 text-center text-xs font-semibold text-stone-800 transition hover:bg-stone-50"
                                >
                                    Hubungi Tim
                                </Link>
                            </div>
                        </Reveal>
                    </div>
                </section>

                {/* 9. TESTIMONIALS */}
                <section className="border-t border-stone-200/70 py-20">
                    <div className="mx-auto max-w-6xl px-6">
                        <Reveal>
                            <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                                Testimoni
                            </span>
                            <h2 className="mt-2 max-w-md text-3xl font-extrabold tracking-tight text-stone-900">
                                Disukai pemilik kost di seluruh Indonesia.
                            </h2>
                        </Reveal>

                        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                            {/* Featured Maroon Testimonial Card */}
                            <Reveal delay={60}>
                                <div className="flex h-full flex-col justify-between rounded-2xl bg-[#7F1D1D] p-6 text-white shadow-lg transition duration-300 hover:-translate-y-1">
                                    <div>
                                        <Quote className="h-6 w-6 text-red-300" />
                                        <p className="mt-4 text-xs leading-relaxed text-red-50 sm:text-sm">
                                            “Sejak memakai KostPilot, saya tidak
                                            pernah lagi lupa menagih sewa
                                            bulanan. Laporan PDF-nya juga sangat
                                            membantu saat rekap keuangan akhir
                                            bulan.”
                                        </p>
                                    </div>
                                    <div className="mt-6 flex items-center gap-3 border-t border-white/15 pt-4">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs font-bold">
                                            LY
                                        </span>
                                        <div>
                                            <p className="text-xs font-bold">
                                                Lamine Yamal
                                            </p>
                                            <p className="text-[11px] text-red-200">
                                                Pemilik Kost Griya Melati (32
                                                Kamar)
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Reveal>

                            {/* Light Card 2 */}
                            <Reveal delay={140}>
                                <div className="flex h-full flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs transition duration-300 hover:-translate-y-1 hover:shadow-md">
                                    <div>
                                        <Quote className="h-6 w-6 text-stone-300" />
                                        <p className="mt-4 text-xs leading-relaxed text-stone-600 sm:text-sm">
                                            “Penghuni kost mahasiswa saya sangat
                                            terbantu karena bisa langsung cek
                                            tagihan dan upload bukti transfer
                                            lewat HP tanpa harus kirim chat
                                            satu-satu.”
                                        </p>
                                    </div>
                                    <div className="mt-6 flex items-center gap-3 border-t border-stone-100 pt-4">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-stone-700">
                                            KM
                                        </span>
                                        <div>
                                            <p className="text-xs font-bold text-stone-900">
                                                Kylian Mbappe
                                            </p>
                                            <p className="text-[11px] text-stone-500">
                                                Pengelola Kost Putri Cendana
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Reveal>

                            {/* Light Card 3 */}
                            <Reveal delay={220}>
                                <div className="flex h-full flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs transition duration-300 hover:-translate-y-1 hover:shadow-md">
                                    <div>
                                        <Quote className="h-6 w-6 text-stone-300" />
                                        <p className="mt-4 text-xs leading-relaxed text-stone-600 sm:text-sm">
                                            “Tampilannya bersih dan langsung
                                            paham cara pakainya. Pemisahan akun
                                            pemilik dan penghuni membuat
                                            administrasi jauh lebih tertib.”
                                        </p>
                                    </div>
                                    <div className="mt-6 flex items-center gap-3 border-t border-stone-100 pt-4">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-stone-700">
                                            EH
                                        </span>
                                        <div>
                                            <p className="text-xs font-bold text-stone-900">
                                                Erling Haaland
                                            </p>
                                            <p className="text-[11px] text-stone-500">
                                                Pemilik Kost Eksekutif Surakarta
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </Reveal>
                        </div>
                    </div>
                </section>

                {/* 10. FAQ ACCORDION */}
                <section
                    id="faq"
                    className="scroll-mt-20 border-t border-stone-200/70 py-20"
                >
                    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 lg:grid-cols-12">
                        <Reveal className="lg:col-span-4">
                            <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                                FAQ
                            </span>
                            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
                                Pertanyaan, terjawab.
                            </h2>
                            <p className="mt-3 text-xs leading-relaxed text-stone-600 sm:text-sm">
                                Masih memiliki pertanyaan seputar penggunaan
                                KostPilot? Temukan jawaban cepat di samping.
                            </p>
                        </Reveal>

                        <Reveal
                            delay={100}
                            className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white px-6 lg:col-span-8"
                        >
                            {faqs.map((faq, idx) => {
                                const isOpen = openFaq === idx;
                                return (
                                    <div key={idx} className="py-4">
                                        <button
                                            type="button"
                                            onClick={() => toggleFaq(idx)}
                                            className="flex w-full cursor-pointer items-center justify-between gap-4 text-left text-xs font-bold text-stone-900 transition hover:text-[#B91C1C] sm:text-sm"
                                        >
                                            <span>{faq.q}</span>
                                            <ChevronDown
                                                className={`h-4 w-4 shrink-0 text-stone-500 transition-transform duration-300 ${
                                                    isOpen
                                                        ? 'rotate-180 text-[#B91C1C]'
                                                        : ''
                                                }`}
                                            />
                                        </button>
                                        <div
                                            className={`grid transition-all duration-300 ease-out ${
                                                isOpen
                                                    ? 'grid-rows-[1fr] opacity-100'
                                                    : 'grid-rows-[0fr] opacity-0'
                                            }`}
                                        >
                                            <p className="overflow-hidden pt-2.5 text-xs leading-relaxed text-stone-600">
                                                {faq.a}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </Reveal>
                    </div>
                </section>

                {/* 11. BOTTOM DARK MAROON CTA BANNER */}
                <section className="mx-auto max-w-6xl px-6 pb-20">
                    <Reveal>
                        <div className="rounded-3xl bg-[#6D1212] px-6 py-14 text-center text-white shadow-xl sm:px-12">
                            <h2 className="text-2xl leading-tight font-extrabold tracking-tight sm:text-4xl">
                                Kurangi Waktu Mengelola.
                                <br />
                                Lebih Banyak Waktu Berkembang.
                            </h2>
                            <p className="mx-auto mt-3 max-w-md text-xs text-red-100/90 sm:text-sm">
                                Mulai kelola kamar, tagihan, dan laporan
                                pendapatan kost Anda secara digital hari ini.
                            </p>
                            <div className="mt-6">
                                <Link
                                    href={
                                        auth?.user ? '/dashboard' : '/register'
                                    }
                                    className="group inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-[#6D1212] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-red-50 hover:shadow-lg"
                                >
                                    Mulai Sekarang
                                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                </Link>
                            </div>
                        </div>
                    </Reveal>
                </section>

                {/* 12. FOOTER */}
                <footer className="border-t border-stone-200 bg-white py-12">
                    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-6 sm:grid-cols-2 md:grid-cols-5">
                        <div className="md:col-span-2">
                            <div className="flex items-center gap-2">
                                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#B91C1C] text-white">
                                    <Building2 className="h-3.5 w-3.5" />
                                </div>
                                <span className="text-sm font-extrabold text-stone-900">
                                    Kost<span className="text-[#B91C1C]">Pilot</span>
                                </span>
                            </div>
                            <p className="mt-3 max-w-xs text-xs leading-relaxed text-stone-500">
                                Sistem manajemen operasional kost modern untuk
                                pencatatan kamar, tagihan otomatis, dan laporan
                                keuangan PDF.
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-bold text-stone-900">
                                Produk
                            </p>
                            <ul className="mt-3 space-y-2 text-xs text-stone-500">
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => scrollToSection('fitur')}
                                        className="cursor-pointer transition hover:text-stone-900"
                                    >
                                        Fitur Utama
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            scrollToSection('dashboard-preview')
                                        }
                                        className="cursor-pointer transition hover:text-stone-900"
                                    >
                                        Dashboard
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => scrollToSection('harga')}
                                        className="cursor-pointer transition hover:text-stone-900"
                                    >
                                        Harga
                                    </button>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <p className="text-xs font-bold text-stone-900">
                                Akses
                            </p>
                            <ul className="mt-3 space-y-2 text-xs text-stone-500">
                                <li>
                                    <Link
                                        href="/login"
                                        className="transition hover:text-stone-900"
                                    >
                                        Masuk Akun
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/register"
                                        className="transition hover:text-stone-900"
                                    >
                                        Daftar Penghuni
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <p className="text-xs font-bold text-stone-900">
                                Keamanan
                            </p>
                            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-stone-500">
                                <ShieldCheck className="h-4 w-4 text-[#B91C1C]" />
                                Role-Based Access Control
                            </p>
                        </div>
                    </div>

                    <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-stone-100 px-6 pt-6 text-[11px] text-stone-400 sm:flex-row">
                        <p>© 2026 KostPilot Management System.</p>
                        <p>
                            Dibangun dengan Laravel, Inertia React & Tailwind
                            CSS
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
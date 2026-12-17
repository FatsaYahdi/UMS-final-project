import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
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
    Quote,
    ShieldCheck,
    Sparkles,
    Users,
} from 'lucide-react';
import React, { useState } from 'react';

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

export default function Welcome() {
    const { auth } = usePage<PageProps>().props;
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const toggleFaq = (index: number) => {
        setOpenFaq(openFaq === index ? null : index);
    };

    return (
        <>
            <Head title="KostPilot — Bisnis Kost Anda, Terkendali" />

            <div className="min-h-screen bg-[#FAF8F5] text-stone-900 antialiased selection:bg-[#7F1D1D] selection:text-white">
                {/* 1. TOP NAVBAR */}
                <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-[#FAF8F5]/90 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B91C1C] text-white shadow-xs">
                                <Building2 className="h-4 w-4" />
                            </div>
                            <span className="text-base font-extrabold tracking-tight text-stone-900">
                                Kost<span className="text-[#B91C1C]">Pilot</span>
                            </span>
                        </Link>

                        <nav className="hidden items-center gap-7 text-xs font-medium text-stone-600 md:flex">
                            <a href="#fitur" className="transition hover:text-stone-900">
                                Fitur
                            </a>
                            <a href="#dashboard-preview" className="transition hover:text-stone-900">
                                Dashboard
                            </a>
                            <a href="#cara-kerja" className="transition hover:text-stone-900">
                                Cara Kerja
                            </a>
                            <a href="#harga" className="transition hover:text-stone-900">
                                Harga
                            </a>
                            <a href="#faq" className="transition hover:text-stone-900">
                                FAQ
                            </a>
                        </nav>

                        <div className="flex items-center gap-3">
                            {auth?.user ? (
                                <Link
                                    href="/dashboard"
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#991B1B]"
                                >
                                    <LayoutDashboard className="h-3.5 w-3.5" />
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="px-3 py-2 text-xs font-semibold text-stone-700 transition hover:text-stone-900"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="rounded-lg bg-[#B91C1C] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#991B1B]"
                                    >
                                        Mulai Gratis
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {/* 2. HERO SECTION */}
                <section id="home" className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 overflow-hidden px-6 pt-28 pb-20 lg:grid-cols-[55fr_45fr] lg:gap-10 lg:pt-36 lg:pb-28">
                    {/* Left Copy */}
                    <div className="relative z-10">
                        <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50/80 px-3 py-1 text-xs font-medium text-[#7F1D1D]">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>Cara lebih cerdas mengelola kost Anda.</span>
                            <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[#B91C1C]" />
                        </div>

                        <h1 className="mt-5 text-4xl leading-[1.02] font-extrabold tracking-tight text-stone-900 sm:text-5xl lg:text-[4.5rem]">
                            Bisnis Kost Anda,
                            <br />
                            <span className="text-[#B91C1C]">Terkendali.</span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
                            Berhenti mengelola kost Anda dengan spreadsheet dan pesan WhatsApp tanpa akhir. Kelola anak kost, pembayaran, kamar, dan laporan dalam satu platform sederhana.
                        </p>

                        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <Link
                                href={auth?.user ? '/dashboard' : '/register'}
                                className="group inline-flex items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#991B1B]"
                            >
                                Mulai Kelola
                                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </Link>
                            <a
                                href="#fitur"
                                className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white/70 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-white"
                            >
                                Jelajahi Fitur
                            </a>
                        </div>

                        <div className="mt-9 flex items-center gap-3">
                            <div className="flex -space-x-2.5">
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-stone-800 text-[10px] font-semibold text-white">AR</span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-[#B91C1C] text-[10px] font-semibold text-white">DS</span>
                                <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FAF8F5] bg-amber-600 text-[10px] font-semibold text-white">NW</span>
                            </div>
                            <p className="text-sm text-stone-600">
                                Dipercaya oleh <strong className="font-semibold text-stone-900">1.200+ pemilik kost</strong>{' '}
                                di seluruh Indonesia
                            </p>
                        </div>
                    </div>

                    {/* Right Hero Dashboard Mockup */}
                    <div className="relative">
                        <div className="rounded-2xl border border-stone-200/90 bg-white p-4 shadow-[0_24px_60px_-15px_rgba(28,25,23,0.12)] sm:p-5">
                            {/* Browser Top Bar */}
                            <div className="mb-4 flex items-center justify-between border-b border-stone-100 pb-3">
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                                    <span className="ml-2 text-[11px] font-medium text-stone-400">app.kostpilot.id/dashboard</span>
                                </div>
                                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">● Online</span>
                            </div>

                            {/* Mini KPI Row */}
                            <div className="grid grid-cols-3 gap-2.5">
                                <div className="rounded-xl border border-stone-100 bg-stone-50/70 p-3">
                                    <p className="text-[10px] text-stone-500">Okupansi</p>
                                    <p className="mt-0.5 text-base font-extrabold text-stone-900">92%</p>
                                    <p className="text-[10px] text-emerald-600">22/24 Kamar</p>
                                </div>
                                <div className="rounded-xl border border-stone-100 bg-stone-50/70 p-3">
                                    <p className="text-[10px] text-stone-500">Pemasukan</p>
                                    <p className="mt-0.5 text-base font-extrabold text-stone-900">Rp 28,4jt</p>
                                    <p className="text-[10px] text-emerald-600">+12% bln ini</p>
                                </div>
                                <div className="rounded-xl border border-stone-100 bg-stone-50/70 p-3">
                                    <p className="text-[10px] text-stone-500">Tagihan</p>
                                    <p className="mt-0.5 text-base font-extrabold text-[#B91C1C]">2 Pending</p>
                                    <p className="text-[10px] text-stone-500">Jatuh tempo H-2</p>
                                </div>
                            </div>

                            {/* Mini Revenue Bar Chart + Donut */}
                            <div className="mt-4 grid grid-cols-12 gap-3 rounded-xl border border-stone-100 bg-white p-3.5">
                                <div className="col-span-8">
                                    <div className="mb-2 flex items-center justify-between">
                                        <span className="text-[11px] font-bold text-stone-800">Tren Pendapatan Bulanan</span>
                                        <span className="text-[10px] text-stone-400">2026</span>
                                    </div>
                                    <div className="flex h-24 items-end gap-1.5 pt-2">
                                        {[42, 55, 48, 65, 70, 62, 78, 84, 76, 90, 88, 100].map((val, idx) => (
                                            <div
                                                key={idx}
                                                style={{ height: `${val}%` }}
                                                className={`flex-1 rounded-t-sm ${idx >= 9 ? 'bg-[#B91C1C]' : 'bg-red-200'}`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <div className="col-span-4 flex flex-col items-center justify-center border-l border-stone-100 pl-3">
                                    <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-[6px] border-[#B91C1C]">
                                        <span className="text-xs font-extrabold text-stone-900">92%</span>
                                    </div>
                                    <span className="mt-2 text-[10px] font-medium text-stone-500">Kamar Terisi</span>
                                </div>
                            </div>

                            {/* Floating Notification Pill */}
                            <div className="mt-3 flex items-center justify-between rounded-xl border border-red-100 bg-red-50/70 px-3.5 py-2.5">
                                <div className="flex items-center gap-2.5">
                                    <Bell className="h-4 w-4 text-[#B91C1C]" />
                                    <span className="text-[11px] font-medium text-stone-800">Pengingat jatuh tempo terkirim ke 2 penghuni</span>
                                </div>
                                <span className="text-[10px] font-bold text-[#B91C1C]">Otomatis</span>
                            </div>
                        </div>

                        {/* Floating payment card */}
                        <div className="absolute -left-3 top-16 hidden items-center gap-2.5 rounded-xl border border-stone-200 bg-white p-3 shadow-lg sm:flex lg:-left-6">
                            <span className="grid h-8 w-8 place-items-center rounded-md bg-red-50 text-[#B91C1C]"><Check className="h-4 w-4" strokeWidth={2.5} /></span>
                            <div className="pr-1">
                                <div className="text-[11px] font-semibold text-stone-900">Pembayaran diterima</div>
                                <div className="text-[10px] text-stone-600">Rp 850.000 dari Andi Pratama</div>
                            </div>
                        </div>

                        {/* Floating occupancy card */}
                        <div className="absolute -right-3 bottom-12 hidden items-center gap-2.5 rounded-xl border border-stone-200 bg-white p-3 shadow-lg sm:flex lg:-right-6">
                            <div className="relative grid h-8 w-8 place-items-center">
                                <svg width={32} height={32} viewBox="0 0 32 32" className="-rotate-90">
                                    <circle cx={16} cy={16} r={13} fill="none" stroke="rgba(26,26,26,0.10)" strokeWidth={4} />
                                    <circle cx={16} cy={16} r={13} fill="none" stroke="#D08A82" strokeWidth={4} strokeLinecap="round" strokeDasharray={`${(86 / 100) * 2 * Math.PI * 13} ${2 * Math.PI * 13}`} />
                                </svg>
                            </div>
                            <div className="pr-1">
                                <div className="text-[11px] font-semibold text-stone-900">Tingkat okupansi</div>
                                <div className="text-[10px] text-stone-600">86% — di atas target</div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 3. DARK MAROON METRICS STRIP */}
                <section className="bg-[#6D1212] py-12 text-white">
                    <div className="mx-auto max-w-6xl px-6">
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
                                <p className="mt-1 text-xs text-red-200">Uptime Sistem</p>
                            </div>
                            <div>
                                <p className="text-2xl font-bold">4.9/5</p>
                                <p className="mt-1 text-xs text-red-200">Rating Pemilik</p>
                            </div>
                        </div>

                        <p className="mt-6 text-xs text-red-200/90">
                            Digunakan oleh pengelola kost eksklusif, rumah kost mahasiswa,
                            hingga kontrakan modern di berbagai kota.
                        </p>
                    </div>
                </section>

                {/* 4. BENTO GRID FEATURES */}
                <section id="fitur" className="mx-auto max-w-6xl px-6 py-20">
                    <div className="max-w-xl">
                        <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                            Fitur Lengkap
                        </span>
                        <h2 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-stone-900 sm:text-4xl">
                            Semua yang Anda butuhkan untuk mengelola kost.
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-stone-600">
                            Tinggalkan pencatatan manual di buku atau spreadsheet yang
                            rawan selisih. Pantau seluruh operasional dalam satu tempat.
                        </p>
                    </div>

                    <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
                        {/* Card 1 */}
                        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs">
                            <div className="mb-3 flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#B91C1C]">
                                    <DoorOpen className="h-4 w-4" />
                                </div>
                                <h3 className="text-sm font-bold text-stone-900">
                                    Manajemen Kamar & Blok
                                </h3>
                            </div>
                            <p className="text-xs leading-relaxed text-stone-600">
                                Pantau status setiap kamar (terisi, kosong, atau perbaikan)
                                beserta tarif sewa dan fasilitas tambahannya.
                            </p>
                            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
                                <div className="rounded-md bg-[#B91C1C] py-2 text-white">
                                    A-01 Terisi
                                </div>
                                <div className="rounded-md bg-amber-300 py-2 text-stone-900">
                                    A-02 Jatuh Tempo
                                </div>
                                <div className="rounded-md bg-red-400 py-2 text-white">
                                    A-03 Terisi
                                </div>
                                <div className="rounded-md bg-[#7F1D1D] py-2 text-white">
                                    B-01 Terisi
                                </div>
                                <div className="rounded-md bg-[#DC2626] py-2 text-white">
                                    B-02 Terisi
                                </div>
                                <div className="rounded-md bg-amber-200 py-2 text-stone-900">
                                    B-03 Kosong
                                </div>
                            </div>
                        </div>

                        {/* Card 2 */}
                        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs">
                            <div className="mb-3 flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#B91C1C]">
                                    <Users className="h-4 w-4" />
                                </div>
                                <h3 className="text-sm font-bold text-stone-900">
                                    Database Penghuni & Kontrak
                                </h3>
                            </div>
                            <p className="text-xs leading-relaxed text-stone-600">
                                Simpan identitas penghuni, nomor WhatsApp, tanggal masuk,
                                serta durasi kontrak sewa secara terstruktur.
                            </p>
                            <div className="mt-4 divide-y divide-stone-100 rounded-xl border border-stone-100 px-3">
                                <div className="flex items-center justify-between py-2.5 text-xs">
                                    <span className="font-semibold text-stone-800">
                                        Raka Pratama • Kamar A-01
                                    </span>
                                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                        Aktif
                                    </span>
                                </div>
                                <div className="flex items-center justify-between py-2.5 text-xs">
                                    <span className="font-semibold text-stone-800">
                                        Nadia Putri • Kamar A-02
                                    </span>
                                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                        Aktif
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Card 3 */}
                        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs">
                            <div className="mb-3 flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#B91C1C]">
                                    <FileSpreadsheet className="h-4 w-4" />
                                </div>
                                <h3 className="text-sm font-bold text-stone-900">
                                    Laporan Keuangan & Ekspor PDF
                                </h3>
                            </div>
                            <p className="text-xs leading-relaxed text-stone-600">
                                Rekap pemasukan bulanan otomatis dari seluruh pembayaran
                                terverifikasi dan unduh laporan PDF dalam satu klik.
                            </p>
                            <div className="mt-4 space-y-2 rounded-xl bg-stone-50 p-3 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-stone-500">Sewa Kamar</span>
                                    <span className="font-bold text-stone-900">
                                        Rp 24.500.000
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-stone-500">Fasilitas Tambahan</span>
                                    <span className="font-bold text-stone-900">
                                        Rp 3.900.000
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Card 4 */}
                        <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-2xs">
                            <div className="mb-3 flex items-center gap-2.5">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-[#B91C1C]">
                                    <Bell className="h-4 w-4" />
                                </div>
                                <h3 className="text-sm font-bold text-stone-900">
                                    Notifikasi Pengingat Otomatis
                                </h3>
                            </div>
                            <p className="text-xs leading-relaxed text-stone-600">
                                Sistem antrean otomatis mengirimkan pengingat sebelum jatuh
                                tempo dan konfirmasi setelah pembayaran diverifikasi.
                            </p>
                            <div className="mt-4 flex items-center justify-between rounded-xl border border-red-100 bg-red-50/60 p-3 text-xs">
                                <span className="font-medium text-stone-800">
                                    INV-2026-014 • Jatuh tempo besok
                                </span>
                                <span className="font-bold text-[#B91C1C]">Terkirim</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 5. DARK MAROON FULL DASHBOARD SHOWCASE */}
                <section id="dashboard-preview" className="bg-[#5C0F0F] py-20 text-white">
                    <div className="mx-auto max-w-6xl px-6">
                        <div className="max-w-lg">
                            <span className="text-[11px] font-bold tracking-wider text-red-300 uppercase">
                                Tampilan Terpadu
                            </span>
                            <h2 className="mt-2 text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl">
                                Satu dashboard.
                                <br />
                                Kontrol penuh.
                            </h2>
                            <p className="mt-3 text-sm leading-relaxed text-red-100/85">
                                Lihat ringkasan okupansi kamar, tagihan berjalan, serta
                                grafik pendapatan bulanan dalam satu layar yang bersih.
                            </p>
                            <div className="mt-5">
                                <Link
                                    href={auth?.user ? '/dashboard' : '/login'}
                                    className="inline-flex items-center gap-2 rounded-lg bg-[#DC2626] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#B91C1C]"
                                >
                                    Masuk ke Dashboard
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                        </div>

                        {/* Large White Dashboard Mockup */}
                        <div className="mt-10 rounded-2xl border border-white/15 bg-white p-5 text-stone-900 shadow-2xl sm:p-7">
                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
                                <div className="flex items-center gap-2">
                                    <span className="h-3 w-3 rounded-full bg-red-400" />
                                    <span className="h-3 w-3 rounded-full bg-amber-400" />
                                    <span className="h-3 w-3 rounded-full bg-emerald-400" />
                                    <span className="ml-2 text-xs font-bold text-stone-700">
                                        Ringkasan Operasional KostPilot
                                    </span>
                                </div>
                                <span className="rounded-md bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-600">
                                    Periode Desember 2026
                                </span>
                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                                <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
                                    <p className="text-xs text-stone-500">Total Kamar</p>
                                    <p className="mt-1 text-2xl font-extrabold">24 Unit</p>
                                </div>
                                <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
                                    <p className="text-xs text-stone-500">Terisi</p>
                                    <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                                        22 Unit
                                    </p>
                                </div>
                                <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
                                    <p className="text-xs text-stone-500">Tagihan Lunas</p>
                                    <p className="mt-1 text-2xl font-extrabold">20 Inv</p>
                                </div>
                                <div className="rounded-xl border border-stone-100 bg-stone-50 p-4">
                                    <p className="text-xs text-stone-500">Total Pemasukan</p>
                                    <p className="mt-1 text-2xl font-extrabold text-[#B91C1C]">
                                        Rp 28.400.000
                                    </p>
                                </div>
                            </div>

                            {/* Full Bar Chart */}
                            <div className="mt-6 rounded-xl border border-stone-100 p-5">
                                <div className="mb-4 flex items-center justify-between">
                                    <span className="text-xs font-bold text-stone-800">
                                        Grafik Pemasukan 12 Bulan Terakhir
                                    </span>
                                    <BarChart3 className="h-4 w-4 text-[#B91C1C]" />
                                </div>
                                <div className="flex h-36 items-end gap-2 sm:gap-3">
                                    {[48, 54, 60, 58, 66, 72, 75, 80, 78, 86, 92, 100].map(
                                        (height, idx) => (
                                            <div
                                                key={idx}
                                                className="flex flex-1 flex-col items-center gap-1.5"
                                            >
                                                <div
                                                    style={{ height: `${height}%` }}
                                                    className={`w-full rounded-t-md ${
                                                        idx === 11
                                                            ? 'bg-[#991B1B]'
                                                            : 'bg-[#DC2626]'
                                                    }`}
                                                />
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 6. THREE SIMPLE STEPS */}
                <section id="cara-kerja" className="mx-auto max-w-6xl px-6 py-20 text-center">
                    <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                        Cara Kerja
                    </span>
                    <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
                        Aktif dalam tiga langkah sederhana.
                    </h2>
                    <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-stone-600 sm:text-sm">
                        Mulai digitalisasi operasional kost Anda dalam hitungan menit tanpa
                        instalasi rumit.
                    </p>

                    <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
                        <div className="flex flex-col items-center">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-[#B91C1C]">
                                <Building2 className="h-5 w-5" />
                            </div>
                            <span className="mt-4 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#B91C1C] text-[10px] font-bold text-white">
                                1
                            </span>
                            <h3 className="mt-2.5 text-sm font-bold text-stone-900">
                                Daftarkan Properti & Kamar
                            </h3>
                            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-stone-600">
                                Tambahkan daftar kamar, fasilitas tambahan, dan harga sewa
                                per bulan sesuai tipe kamar.
                            </p>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-[#B91C1C]">
                                <Users className="h-5 w-5" />
                            </div>
                            <span className="mt-4 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#B91C1C] text-[10px] font-bold text-white">
                                2
                            </span>
                            <h3 className="mt-2.5 text-sm font-bold text-stone-900">
                                Tambahkan Kontrak Penghuni
                            </h3>
                            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-stone-600">
                                Hubungkan penghuni ke unit kamar yang ditempati dan atur
                                jadwal tagihan rutinnya.
                            </p>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-[#B91C1C]">
                                <CreditCard className="h-5 w-5" />
                            </div>
                            <span className="mt-4 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#B91C1C] text-[10px] font-bold text-white">
                                3
                            </span>
                            <h3 className="mt-2.5 text-sm font-bold text-stone-900">
                                Pantau Bayar & Unduh PDF
                            </h3>
                            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-stone-600">
                                Verifikasi bukti transfer penghuni dan cetak laporan
                                pemasukan bulanan kapan saja.
                            </p>
                        </div>
                    </div>
                </section>

                {/* 7. WARM BEIGE BENEFITS & 12 JAM METRIC */}
                <section className="bg-[#EFE5CE] py-20">
                    <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12">
                        <div className="space-y-5 lg:col-span-5">
                            <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                                Efisiensi Nyata
                            </span>
                            <h2 className="text-3xl leading-tight font-extrabold tracking-tight text-stone-900">
                                Kenapa pemilik kost beralih ke KostPilot.
                            </h2>
                            <p className="text-xs leading-relaxed text-stone-700 sm:text-sm">
                                Mengurangi pekerjaan administratif berulang sehingga Anda
                                bisa fokus mengembangkan kualitas dan okupansi properti.
                            </p>

                            <div className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xs">
                                <div className="flex items-center gap-3">
                                    <Clock className="h-6 w-6 text-[#B91C1C]" />
                                    <span className="text-3xl font-extrabold text-stone-900">
                                        12 jam
                                    </span>
                                </div>
                                <p className="mt-2 text-xs leading-relaxed text-stone-600">
                                    Rata-rata waktu administrasi bulanan yang berhasil
                                    dihemat oleh pemilik kost setelah beralih dari rekap
                                    manual.
                                </p>
                            </div>
                        </div>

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
                                <div
                                    key={index}
                                    className="flex items-start gap-3.5 rounded-xl border border-stone-300/60 bg-[#F7F1E3] p-4"
                                >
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
                            ))}
                        </div>
                    </div>
                </section>

                {/* 8. PRICING CARDS */}
                <section id="harga" className="mx-auto max-w-6xl px-6 py-20">
                    <div className="text-center">
                        <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                            Paket Berlangganan
                        </span>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
                            Harga sederhana yang tumbuh bersama Anda.
                        </h2>
                        <p className="mx-auto mt-2 max-w-md text-xs text-stone-600 sm:text-sm">
                            Pilih paket sesuai jumlah kamar kost yang Anda kelola saat ini.
                        </p>
                    </div>

                    <div className="mt-12 grid grid-cols-1 items-center gap-6 md:grid-cols-3">
                        {/* Starter */}
                        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs">
                            <p className="text-xs font-bold text-stone-500">Starter</p>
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

                        {/* Pro (Highlighted) */}
                        <div className="relative rounded-2xl border-2 border-[#B91C1C] bg-white p-7 shadow-xl">
                            <span className="absolute -top-3 right-5 rounded-full bg-[#B91C1C] px-3 py-0.5 text-[10px] font-bold text-white">
                                Terpopuler
                            </span>
                            <p className="text-xs font-bold text-[#B91C1C]">Pro</p>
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

                        {/* Scale */}
                        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs">
                            <p className="text-xs font-bold text-stone-500">Scale</p>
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
                    </div>
                </section>

                {/* 9. TESTIMONIALS */}
                <section className="border-t border-stone-200/70 py-20">
                    <div className="mx-auto max-w-6xl px-6">
                        <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                            Testimoni
                        </span>
                        <h2 className="mt-2 max-w-md text-3xl font-extrabold tracking-tight text-stone-900">
                            Disukai pemilik kost di seluruh Indonesia.
                        </h2>

                        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                            {/* Featured Maroon Testimonial Card */}
                            <div className="flex flex-col justify-between rounded-2xl bg-[#7F1D1D] p-6 text-white shadow-lg">
                                <div>
                                    <Quote className="h-6 w-6 text-red-300" />
                                    <p className="mt-4 text-xs leading-relaxed text-red-50 sm:text-sm">
                                        “Sejak memakai KostPilot, saya tidak pernah lagi
                                        lupa menagih sewa bulanan. Laporan PDF-nya juga
                                        sangat membantu saat rekap keuangan akhir bulan.”
                                    </p>
                                </div>
                                <div className="mt-6 flex items-center gap-3 border-t border-white/15 pt-4">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-xs font-bold">
                                        LY
                                    </span>
                                    <div>
                                        <p className="text-xs font-bold">Lamine Yamal</p>
                                        <p className="text-[11px] text-red-200">
                                            Pemilik Kost Griya Melati (32 Kamar)
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Light Card 2 */}
                            <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs">
                                <div>
                                    <Quote className="h-6 w-6 text-stone-300" />
                                    <p className="mt-4 text-xs leading-relaxed text-stone-600 sm:text-sm">
                                        “Penghuni kost mahasiswa saya sangat terbantu karena
                                        bisa langsung cek tagihan dan upload bukti transfer
                                        lewat HP tanpa harus kirim chat satu-satu.”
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
                                            Pengelola Kost Putri Cendana
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Light Card 3 */}
                            <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs">
                                <div>
                                    <Quote className="h-6 w-6 text-stone-300" />
                                    <p className="mt-4 text-xs leading-relaxed text-stone-600 sm:text-sm">
                                        “Tampilannya bersih dan langsung paham cara
                                        pakainya. Pemisahan akun pemilik dan penghuni
                                        membuat administrasi jauh lebih tertib.”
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
                                            Pemilik Kost Eksekutif Surakarta
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 10. FAQ ACCORDION */}
                <section id="faq" className="border-t border-stone-200/70 py-20">
                    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 lg:grid-cols-12">
                        <div className="lg:col-span-4">
                            <span className="text-[11px] font-bold tracking-wider text-[#B91C1C] uppercase">
                                FAQ
                            </span>
                            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-900">
                                Pertanyaan, terjawab.
                            </h2>
                            <p className="mt-3 text-xs leading-relaxed text-stone-600 sm:text-sm">
                                Masih memiliki pertanyaan seputar penggunaan KostPilot?
                                Temukan jawaban cepat di samping.
                            </p>
                        </div>

                        <div className="divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white px-6 lg:col-span-8">
                            {faqs.map((faq, idx) => {
                                const isOpen = openFaq === idx;
                                return (
                                    <div key={idx} className="py-4">
                                        <button
                                            type="button"
                                            onClick={() => toggleFaq(idx)}
                                            className="flex w-full items-center justify-between gap-4 text-left text-xs font-bold text-stone-900 sm:text-sm"
                                        >
                                            <span>{faq.q}</span>
                                            <ChevronDown
                                                className={`h-4 w-4 shrink-0 text-stone-500 transition-transform ${
                                                    isOpen ? 'rotate-180' : ''
                                                }`}
                                            />
                                        </button>
                                        {isOpen && (
                                            <p className="mt-2.5 text-xs leading-relaxed text-stone-600">
                                                {faq.a}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* 11. BOTTOM DARK MAROON CTA BANNER */}
                <section className="mx-auto max-w-6xl px-6 pb-20">
                    <div className="rounded-3xl bg-[#6D1212] px-6 py-14 text-center text-white shadow-xl sm:px-12">
                        <h2 className="text-2xl leading-tight font-extrabold tracking-tight sm:text-4xl">
                            Kurangi Waktu Mengelola.
                            <br />
                            Lebih Banyak Waktu Berkembang.
                        </h2>
                        <p className="mx-auto mt-3 max-w-md text-xs text-red-100/90 sm:text-sm">
                            Mulai kelola kamar, tagihan, dan laporan pendapatan kost Anda
                            secara digital hari ini.
                        </p>
                        <div className="mt-6">
                            <Link
                                href={auth?.user ? '/dashboard' : '/register'}
                                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-[#6D1212] shadow-sm transition hover:bg-red-50"
                            >
                                Mulai Sekarang
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>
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
                                Sistem manajemen operasional kost modern untuk pencatatan
                                kamar, tagihan otomatis, dan laporan keuangan PDF.
                            </p>
                        </div>

                        <div>
                            <p className="text-xs font-bold text-stone-900">Produk</p>
                            <ul className="mt-3 space-y-2 text-xs text-stone-500">
                                <li>
                                    <a href="#fitur" className="hover:text-stone-900">
                                        Fitur Utama
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="#dashboard-preview"
                                        className="hover:text-stone-900"
                                    >
                                        Dashboard
                                    </a>
                                </li>
                                <li>
                                    <a href="#harga" className="hover:text-stone-900">
                                        Harga
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <p className="text-xs font-bold text-stone-900">Akses</p>
                            <ul className="mt-3 space-y-2 text-xs text-stone-500">
                                <li>
                                    <Link href="/login" className="hover:text-stone-900">
                                        Masuk Akun
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/register" className="hover:text-stone-900">
                                        Daftar Penghuni
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <p className="text-xs font-bold text-stone-900">Keamanan</p>
                            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-stone-500">
                                <ShieldCheck className="h-4 w-4 text-[#B91C1C]" />
                                Role-Based Access Control
                            </p>
                        </div>
                    </div>

                    <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-2 border-t border-stone-100 px-6 pt-6 text-[11px] text-stone-400 sm:flex-row">
                        <p>© 2026 KostPilot Management System.</p>
                        <p>Dibangun dengan Laravel, Inertia React & Tailwind CSS</p>
                    </div>
                </footer>
            </div>
        </>
    );
}
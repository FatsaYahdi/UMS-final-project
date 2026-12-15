import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Bell,
    Building2,
    Check,
    CreditCard,
    DoorOpen,
    FileText,
    LayoutDashboard,
    Receipt,
    Users,
} from 'lucide-react';
import React, { useRef, useState } from 'react';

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

export default function Welcome() {
    const { auth } = usePage<PageProps>().props;
    const previewRef = useRef<HTMLDivElement>(null);

    const [tilt, setTilt] = useState({ rotateX: 2, rotateY: -5 });

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!previewRef.current) return;

        const rect = previewRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Kemiringan 3D halus & natural (maksimal 8 derajat)
        const rotateX = ((y - centerY) / centerY) * -8;
        const rotateY = ((x - centerX) / centerX) * 8;

        setTilt({ rotateX, rotateY });
    };

    const handleMouseLeave = () => {
        setTilt({ rotateX: 2, rotateY: -5 });
    };

    return (
        <>
            <Head title="KostKu — Sistem Manajemen Operasional Kost" />

            <div className="min-h-screen bg-white text-slate-900 antialiased selection:bg-slate-900 selection:text-white">
                {/* Top Navigation */}
                <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
                        <Link href="/" className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
                                <Building2 className="h-4.5 w-4.5" />
                            </div>
                            <span className="text-base font-bold tracking-tight text-slate-900">
                                KostKu
                            </span>
                        </Link>

                        <nav className="flex items-center gap-6">
                            <a
                                href="#modul"
                                className="hidden text-sm font-medium text-slate-600 transition hover:text-slate-900 sm:inline"
                            >
                                Modul Sistem
                            </a>
                            <a
                                href="#alur"
                                className="hidden text-sm font-medium text-slate-600 transition hover:text-slate-900 sm:inline"
                            >
                                Alur Kerja
                            </a>

                            {auth?.user ? (
                                <Link
                                    href="/dashboard"
                                    className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                                >
                                    <LayoutDashboard className="h-4 w-4" />
                                    Dashboard
                                </Link>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Link
                                        href="/login"
                                        className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href="/register"
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                                    >
                                        Daftar
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Hero Section */}
                <section className="border-b border-slate-200/70 bg-gradient-to-b from-slate-50/80 to-white">
                    <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-12 lg:py-24">
                        {/* Left Column */}
                        <div className="space-y-6 lg:col-span-6">
                            <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 shadow-2xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                                Sistem Informasi Manajemen Kost
                            </div>

                            <h1 className="text-3xl leading-[1.18] font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem]">
                                Pengelolaan kamar, tagihan, dan laporan kost dalam satu
                                sistem terpadu.
                            </h1>

                            <p className="max-w-lg text-base leading-relaxed text-slate-600">
                                Dirancang untuk memudahkan pemilik kost memantau hunian
                                kamar, memverifikasi pembayaran sewa, serta mencetak
                                rekap pendapatan bulanan secara rapi dan akurat.
                            </p>

                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                <Link
                                    href={auth?.user ? '/dashboard' : '/login'}
                                    className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800"
                                >
                                    {auth?.user ? 'Buka Dashboard' : 'Masuk ke Sistem'}
                                    <ArrowRight className="h-4 w-4" />
                                </Link>

                                {!auth?.user && (
                                    <Link
                                        href="/register"
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                    >
                                        Registrasi Penghuni
                                    </Link>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1.5">
                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                    Akses Owner & Tenant
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                    Pengingat Tagihan Otomatis
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                                    Ekspor Laporan PDF
                                </span>
                            </div>
                        </div>

                        {/* Right Column: Clean Interactive 3D Application Preview */}
                        <div
                            ref={previewRef}
                            onMouseMove={handleMouseMove}
                            onMouseLeave={handleMouseLeave}
                            className="mx-auto w-full max-w-lg [perspective:1200px] lg:col-span-6"
                        >
                            <div
                                style={{
                                    transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                                    transformStyle: 'preserve-3d',
                                }}
                                className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.12)] transition-transform duration-200 ease-out"
                            >
                                {/* Window Top Bar */}
                                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                                    <div className="flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                                        <span className="ml-2 text-xs font-medium text-slate-500">
                                            Ringkasan Operasional
                                        </span>
                                    </div>
                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                        Periode Berjalan
                                    </span>
                                </div>

                                {/* Summary Metrics */}
                                <div className="mt-4 grid grid-cols-2 gap-3">
                                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                                        <p className="text-[11px] font-medium text-slate-500">
                                            Pemasukan Terverifikasi
                                        </p>
                                        <p className="mt-1 text-lg font-bold tracking-tight text-slate-900">
                                            Rp 12.750.000
                                        </p>
                                        <p className="mt-1 text-[11px] text-emerald-700">
                                            14 transaksi lunas
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                                        <p className="text-[11px] font-medium text-slate-500">
                                            Okupansi Kamar
                                        </p>
                                        <p className="mt-1 text-lg font-bold tracking-tight text-slate-900">
                                            14 / 16 Unit
                                        </p>
                                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                                            <div className="h-full w-[87%] rounded-full bg-slate-900" />
                                        </div>
                                    </div>
                                </div>

                                {/* Room Availability Table Preview */}
                                <div className="mt-4 rounded-xl border border-slate-200/80 p-3.5">
                                    <div className="mb-2.5 flex items-center justify-between text-xs">
                                        <span className="font-semibold text-slate-800">
                                            Status Unit Kamar
                                        </span>
                                        <span className="text-slate-500">
                                            2 unit tersedia
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-medium">
                                        <div className="rounded-md border border-slate-200 bg-slate-100/80 py-1.5 text-slate-700">
                                            A-01 • Terisi
                                        </div>
                                        <div className="rounded-md border border-slate-200 bg-slate-100/80 py-1.5 text-slate-700">
                                            A-02 • Terisi
                                        </div>
                                        <div className="rounded-md border border-emerald-200 bg-emerald-50 py-1.5 text-emerald-700">
                                            A-03 • Kosong
                                        </div>
                                        <div className="rounded-md border border-slate-200 bg-slate-100/80 py-1.5 text-slate-700">
                                            A-04 • Terisi
                                        </div>
                                    </div>
                                </div>

                                {/* Subtle Floating Notification Card (3D Z-layer) */}
                                <div
                                    style={{ transform: 'translateZ(32px)' }}
                                    className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-900/5 sm:-mr-4 sm:ml-4"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                                            <Bell className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-900">
                                                Pengingat Tagihan Jatuh Tempo
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                INV-2026-089 • Rp 850.000
                                            </p>
                                        </div>
                                    </div>
                                    <span className="rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
                                        Terkirim
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Core Modules Section */}
                <section id="modul" className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
                    <div className="max-w-xl">
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                            Modul Utama Aplikasi
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Seluruh pencatatan operasional kost disusun terpisah sesuai
                            peran pemilik dan penghuni.
                        </p>
                    </div>

                    <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300">
                            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
                                <DoorOpen className="h-4.5 w-4.5" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Data Kamar & Fasilitas
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                Pengelolaan unit kamar, harga sewa bulanan, ketersediaan
                                unit, serta rincian biaya fasilitas tambahan.
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300">
                            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
                                <Users className="h-4.5 w-4.5" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Kontrak Sewa Penghuni
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                Pencatatan penghuni aktif, tanggal mulai sewa, dan riwayat
                                penempatan kamar secara terpusat.
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300">
                            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
                                <Receipt className="h-4.5 w-4.5" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Tagihan & Jatuh Tempo
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                Penerbitan tagihan sewa beserta notifikasi pengingat
                                otomatis menjelang tanggal jatuh tempo.
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300">
                            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
                                <CreditCard className="h-4.5 w-4.5" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Verifikasi Pembayaran
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                Penghuni mengunggah bukti pembayaran dan pemilik kost
                                memvalidasi status pelunasan langsung dari sistem.
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300">
                            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
                                <Bell className="h-4.5 w-4.5" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Pusat Notifikasi
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                Pemberitahuan tagihan dan status pembayaran langsung
                                muncul di ikon notifikasi masing-masing pengguna.
                            </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-300">
                            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
                                <FileText className="h-4.5 w-4.5" />
                            </div>
                            <h3 className="text-sm font-semibold text-slate-900">
                                Laporan Keuangan PDF
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                Rekap pemasukan bulanan berdasarkan periode yang dipilih
                                dan dapat diunduh langsung dalam format PDF.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Simple Workflow Section */}
                <section
                    id="alur"
                    className="border-t border-slate-200/80 bg-slate-50/70 py-16"
                >
                    <div className="mx-auto max-w-6xl px-6">
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">
                            Alur Operasional Singkat
                        </h2>
                        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                            <div className="rounded-xl border border-slate-200 bg-white p-5">
                                <span className="text-xs font-bold text-slate-400">
                                    01
                                </span>
                                <h3 className="mt-1 text-sm font-semibold text-slate-900">
                                    Atur Kamar & Penghuni
                                </h3>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                    Pemilik menambahkan daftar kamar, fasilitas, dan
                                    mencatat kontrak sewa penghuni yang menempati unit.
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-white p-5">
                                <span className="text-xs font-bold text-slate-400">
                                    02
                                </span>
                                <h3 className="mt-1 text-sm font-semibold text-slate-900">
                                    Tagihan & Konfirmasi Bayar
                                </h3>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                    Penghuni menerima tagihan, melakukan pembayaran, lalu
                                    mengunggah bukti transfer untuk diverifikasi pemilik.
                                </p>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-white p-5">
                                <span className="text-xs font-bold text-slate-400">
                                    03
                                </span>
                                <h3 className="mt-1 text-sm font-semibold text-slate-900">
                                    Rekap & Ekspor Laporan
                                </h3>
                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                    Seluruh transaksi terverifikasi otomatis masuk ke
                                    laporan pendapatan bulanan dan siap diekspor ke PDF.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Minimal Footer */}
                <footer className="border-t border-slate-200 bg-white py-6">
                    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 text-xs text-slate-500 sm:flex-row">
                        <p>KostKu — Sistem Manajemen Kost</p>
                        <p>Laravel • Inertia React • Tailwind CSS</p>
                    </div>
                </footer>
            </div>
        </>
    );
}
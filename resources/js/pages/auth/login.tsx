import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    Check,
    Eye,
    EyeOff,
    Loader2,
    Lock,
    Mail,
} from 'lucide-react';
import { FormEventHandler, useState } from 'react';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/login', {
            onFinish: () => reset('password'),
        });
    };

    return (
        <>
            <Head title="Masuk — KostPilot" />

            <div className="grid min-h-screen grid-cols-1 bg-[#FAF8F5] text-stone-900 antialiased selection:bg-[#7F1D1D] selection:text-white lg:grid-cols-12">
                {/* Left Side: Dark Maroon Editorial Panel */}
                <div className="hidden flex-col justify-between bg-[#5C0F0F] p-12 text-white lg:col-span-5 lg:flex">
                    {/* Brand Header */}
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#B91C1C] text-white shadow-xs">
                            <Building2 className="h-4.5 w-4.5" />
                        </div>
                        <span className="text-base font-extrabold tracking-tight text-white">
                            Kost<span className="text-red-300">Pilot</span>
                        </span>
                    </Link>

                    {/* Center Info */}
                    <div className="max-w-sm space-y-5">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-red-100">
                            <span className="h-1.5 w-1.5 rounded-full bg-red-300" />
                            Portal Pemilik & Penghuni
                        </div>

                        <h2 className="text-3xl leading-snug font-extrabold tracking-tight">
                            Bisnis Kost Anda, Terkendali.
                        </h2>

                        <p className="text-sm leading-relaxed text-red-100/85">
                            Masuk ke ruang kerja KostPilot untuk memantau okupansi kamar,
                            mengelola tagihan bulanan, dan mengunduh rekap laporan PDF.
                        </p>

                        <div className="space-y-3 border-t border-white/15 pt-5 text-xs text-red-100">
                            <div className="flex items-center gap-2.5">
                                <Check className="h-4 w-4 text-red-300" />
                                <span>Akses terpisah sesuai peran (Owner & Tenant)</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Check className="h-4 w-4 text-red-300" />
                                <span>Pengingat tagihan jatuh tempo otomatis</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Check className="h-4 w-4 text-red-300" />
                                <span>Rekap pemasukan bulanan siap cetak PDF</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="text-xs text-red-200/70">
                        © 2026 KostPilot Management System
                    </div>
                </div>

                {/* Right Side: Clean Form Area */}
                <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-7">
                    <div className="mx-auto w-full max-w-md">
                        <Link
                            href="/"
                            className="mb-8 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 transition hover:text-[#B91C1C]"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Kembali ke Beranda
                        </Link>

                        {/* Mobile Brand Header */}
                        <div className="mb-6 flex items-center gap-2 lg:hidden">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B91C1C] text-white">
                                <Building2 className="h-4 w-4" />
                            </div>
                            <span className="text-base font-extrabold text-stone-900">
                                Kost<span className="text-[#B91C1C]">Pilot</span>
                            </span>
                        </div>

                        <div className="rounded-2xl border border-stone-200/90 bg-white p-7 shadow-sm sm:p-8">
                            <div className="mb-6">
                                <h1 className="text-xl font-extrabold tracking-tight text-stone-900">
                                    Masuk ke Akun
                                </h1>
                                <p className="mt-1 text-xs leading-relaxed text-stone-500 sm:text-sm">
                                    Masukkan email dan kata sandi Anda untuk melanjutkan.
                                </p>
                            </div>

                            {status && (
                                <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                                    {status}
                                </div>
                            )}

                            <form onSubmit={submit} className="space-y-4">
                                {/* Email */}
                                <div>
                                    <label
                                        htmlFor="email"
                                        className="mb-1.5 block text-xs font-semibold text-stone-700"
                                    >
                                        Alamat Email
                                    </label>
                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                                        <input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) =>
                                                setData('email', e.target.value)
                                            }
                                            placeholder="nama@email.com"
                                            autoComplete="username"
                                            autoFocus
                                            required
                                            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-stone-900 transition outline-none placeholder:text-stone-400 focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/15"
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                {/* Password */}
                                <div>
                                    <div className="mb-1.5 flex items-center justify-between">
                                        <label
                                            htmlFor="password"
                                            className="block text-xs font-semibold text-stone-700"
                                        >
                                            Kata Sandi
                                        </label>
                                        {canResetPassword && (
                                            <Link
                                                href="/forgot-password"
                                                className="text-xs font-medium text-[#B91C1C] hover:underline"
                                            >
                                                Lupa kata sandi?
                                            </Link>
                                        )}
                                    </div>
                                    <div className="relative">
                                        <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                                        <input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={data.password}
                                            onChange={(e) =>
                                                setData('password', e.target.value)
                                            }
                                            placeholder="Masukkan kata sandi"
                                            autoComplete="current-password"
                                            required
                                            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-10 pl-10 text-sm text-stone-900 transition outline-none placeholder:text-stone-400 focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/15"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                            className="absolute top-1/2 right-3 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.password}
                                        </p>
                                    )}
                                </div>

                                {/* Remember Me */}
                                <div className="flex items-center pt-1">
                                    <input
                                        id="remember"
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) =>
                                            setData('remember', e.target.checked)
                                        }
                                        className="h-4 w-4 rounded border-stone-300 text-[#B91C1C] focus:ring-[#B91C1C]"
                                    />
                                    <label
                                        htmlFor="remember"
                                        className="ml-2 text-xs text-stone-600"
                                    >
                                        Ingat sesi saya
                                    </label>
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#991B1B] disabled:opacity-60 sm:text-sm"
                                >
                                    {processing && (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    )}
                                    Masuk
                                </button>
                            </form>

                            <p className="mt-6 text-center text-xs text-stone-500">
                                Belum memiliki akun?{' '}
                                <Link
                                    href="/register"
                                    className="font-semibold text-[#B91C1C] hover:underline"
                                >
                                    Daftar sekarang
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
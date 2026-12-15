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
import React, { FormEventHandler, useState } from 'react';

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
            <Head title="Masuk — KostKu" />

            <div className="grid min-h-screen grid-cols-1 bg-white text-slate-900 antialiased lg:grid-cols-12">
                {/* Left Side: Clean Editorial Panel */}
                <div className="hidden flex-col justify-between border-r border-slate-200/80 bg-slate-50/80 p-12 lg:col-span-5 lg:flex">
                    {/* Brand Header */}
                    <Link href="/" className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
                            <Building2 className="h-4.5 w-4.5" />
                        </div>
                        <span className="text-base font-bold tracking-tight text-slate-900">
                            KostKu
                        </span>
                    </Link>

                    {/* Center Info */}
                    <div className="max-w-sm space-y-5">
                        <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 shadow-2xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                            Portal Pemilik & Penghuni
                        </div>

                        <h2 className="text-2xl leading-snug font-bold tracking-tight text-slate-900">
                            Akses operasional kost dan administrasi sewa dalam satu tempat.
                        </h2>

                        <p className="text-sm leading-relaxed text-slate-600">
                            Masuk menggunakan akun terdaftar untuk mengelola unit kamar,
                            memantau tagihan bulanan, atau mengunduh rekap laporan.
                        </p>

                        <div className="space-y-2.5 border-t border-slate-200/80 pt-5 text-xs text-slate-600">
                            <div className="flex items-center gap-2">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Dashboard sesuai hak akses (Owner & Tenant)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Notifikasi otomatis pengingat jatuh tempo</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>Rekap pemasukan bulanan siap cetak PDF</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="text-xs text-slate-400">
                        KostKu — Sistem Manajemen Kost
                    </div>
                </div>

                {/* Right Side: Clean Form Area */}
                <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-7">
                    <div className="mx-auto w-full max-w-md">
                        <Link
                            href="/"
                            className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Kembali ke Beranda
                        </Link>

                        {/* Mobile Brand Header */}
                        <div className="mb-6 flex items-center gap-2.5 lg:hidden">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                                <Building2 className="h-4 w-4" />
                            </div>
                            <span className="text-base font-bold text-slate-900">
                                KostKu
                            </span>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-8">
                            <div className="mb-6">
                                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                                    Masuk ke Akun
                                </h1>
                                <p className="mt-1 text-sm text-slate-500">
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
                                        className="mb-1.5 block text-xs font-medium text-slate-700"
                                    >
                                        Alamat Email
                                    </label>
                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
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
                                            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {errors.email}
                                        </p>
                                    )}
                                </div>

                                {/* Password */}
                                <div>
                                    <div className="mb-1.5 flex items-center justify-between">
                                        <label
                                            htmlFor="password"
                                            className="block text-xs font-medium text-slate-700"
                                        >
                                            Kata Sandi
                                        </label>
                                        {canResetPassword && (
                                            <Link
                                                href="/forgot-password"
                                                className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline"
                                            >
                                                Lupa kata sandi?
                                            </Link>
                                        )}
                                    </div>
                                    <div className="relative">
                                        <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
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
                                            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                            className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password && (
                                        <p className="mt-1 text-xs text-rose-600">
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
                                        className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                                    />
                                    <label
                                        htmlFor="remember"
                                        className="ml-2 text-xs text-slate-600"
                                    >
                                        Ingat sesi saya
                                    </label>
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60"
                                >
                                    {processing && (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    )}
                                    Masuk
                                </button>
                            </form>

                            <p className="mt-6 text-center text-xs text-slate-500">
                                Belum memiliki akun?{' '}
                                <Link
                                    href="/register"
                                    className="font-semibold text-slate-900 hover:underline"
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
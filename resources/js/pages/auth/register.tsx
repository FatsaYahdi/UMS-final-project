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
    Phone,
    User,
} from 'lucide-react';
import { FormEventHandler, useState } from 'react';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/register', {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <>
            <Head title="Daftar Akun — KostPilot" />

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
                            Registrasi Akun Penghuni
                        </div>

                        <h2 className="text-3xl leading-snug font-extrabold tracking-tight">
                            Satu akun untuk seluruh informasi sewa kamar Anda.
                        </h2>

                        <p className="text-sm leading-relaxed text-red-100/85">
                            Daftarkan diri Anda untuk melihat rincian kontrak, memantau
                            tagihan bulanan, serta mengunggah bukti pembayaran secara
                            praktis.
                        </p>

                        <div className="space-y-3 border-t border-white/15 pt-5 text-xs text-red-100">
                            <div className="flex items-center gap-2.5">
                                <Check className="h-4 w-4 text-red-300" />
                                <span>Riwayat tagihan dan status pelunasan transparan</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Check className="h-4 w-4 text-red-300" />
                                <span>Notifikasi otomatis sebelum tanggal jatuh tempo</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Check className="h-4 w-4 text-red-300" />
                                <span>Unggah bukti transfer langsung dari ponsel</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="text-xs text-red-200/70">
                        © 2026 KostPilot Management System
                    </div>
                </div>

                {/* Right Side: Clean Registration Form */}
                <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:col-span-7">
                    <div className="mx-auto w-full max-w-md">
                        <Link
                            href="/"
                            className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 transition hover:text-[#B91C1C]"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Kembali ke Beranda
                        </Link>

                        {/* Mobile Brand Header */}
                        <div className="mb-5 flex items-center gap-2 lg:hidden">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#B91C1C] text-white">
                                <Building2 className="h-4 w-4" />
                            </div>
                            <span className="text-base font-extrabold text-stone-900">
                                Kost<span className="text-[#B91C1C]">Pilot</span>
                            </span>
                        </div>

                        <div className="rounded-2xl border border-stone-200/90 bg-white p-7 shadow-sm sm:p-8">
                            <div className="mb-5">
                                <h1 className="text-xl font-extrabold tracking-tight text-stone-900">
                                    Buat Akun Baru
                                </h1>
                                <p className="mt-1 text-xs leading-relaxed text-stone-500 sm:text-sm">
                                    Lengkapi data diri di bawah ini untuk mendaftar.
                                </p>
                            </div>

                            <form onSubmit={submit} className="space-y-4">
                                {/* Name */}
                                <div>
                                    <label
                                        htmlFor="name"
                                        className="mb-1.5 block text-xs font-semibold text-stone-700"
                                    >
                                        Nama Lengkap
                                    </label>
                                    <div className="relative">
                                        <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                                        <input
                                            id="name"
                                            type="text"
                                            value={data.name}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            placeholder="Masukkan nama lengkap"
                                            autoComplete="name"
                                            autoFocus
                                            required
                                            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-stone-900 transition outline-none placeholder:text-stone-400 focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/15"
                                        />
                                    </div>
                                    {errors.name && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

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

                                {/* Phone */}
                                <div>
                                    <label
                                        htmlFor="phone"
                                        className="mb-1.5 block text-xs font-semibold text-stone-700"
                                    >
                                        Nomor Telepon / WhatsApp
                                    </label>
                                    <div className="relative">
                                        <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                                        <input
                                            id="phone"
                                            type="tel"
                                            value={data.phone}
                                            onChange={(e) =>
                                                setData('phone', e.target.value)
                                            }
                                            placeholder="08xxxxxxxxxx"
                                            autoComplete="tel"
                                            required
                                            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-stone-900 transition outline-none placeholder:text-stone-400 focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/15"
                                        />
                                    </div>
                                    {errors.phone && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>

                                {/* Password */}
                                <div>
                                    <label
                                        htmlFor="password"
                                        className="mb-1.5 block text-xs font-semibold text-stone-700"
                                    >
                                        Kata Sandi
                                    </label>
                                    <div className="relative">
                                        <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                                        <input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={data.password}
                                            onChange={(e) =>
                                                setData('password', e.target.value)
                                            }
                                            placeholder="Minimal 8 karakter"
                                            autoComplete="new-password"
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

                                {/* Confirm Password */}
                                <div>
                                    <label
                                        htmlFor="password_confirmation"
                                        className="mb-1.5 block text-xs font-semibold text-stone-700"
                                    >
                                        Konfirmasi Kata Sandi
                                    </label>
                                    <div className="relative">
                                        <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                                        <input
                                            id="password_confirmation"
                                            type={
                                                showConfirmPassword
                                                    ? 'text'
                                                    : 'password'
                                            }
                                            value={data.password_confirmation}
                                            onChange={(e) =>
                                                setData(
                                                    'password_confirmation',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Ulangi kata sandi"
                                            autoComplete="new-password"
                                            required
                                            className="w-full rounded-lg border border-stone-300 bg-white py-2.5 pr-10 pl-10 text-sm text-stone-900 transition outline-none placeholder:text-stone-400 focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/15"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmPassword(
                                                    !showConfirmPassword,
                                                )
                                            }
                                            className="absolute top-1/2 right-3 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                                        >
                                            {showConfirmPassword ? (
                                                <EyeOff className="h-4 w-4" />
                                            ) : (
                                                <Eye className="h-4 w-4" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.password_confirmation && (
                                        <p className="mt-1 text-xs text-red-600">
                                            {errors.password_confirmation}
                                        </p>
                                    )}
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#991B1B] disabled:opacity-60 sm:text-sm"
                                >
                                    {processing && (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    )}
                                    Buat Akun
                                </button>
                            </form>

                            <p className="mt-6 text-center text-xs text-stone-500">
                                Sudah memiliki akun?{' '}
                                <Link
                                    href="/login"
                                    className="font-semibold text-[#B91C1C] hover:underline"
                                >
                                    Masuk di sini
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
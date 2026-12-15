import { Head, router } from '@inertiajs/react';
import {
    CheckCircle2,
    Clock,
    Download,
    FileSpreadsheet,
    Wallet,
} from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';

interface PaymentRecord {
    id: number;
    invoice_id?: number;
    amount?: number;
    payment_method?: string;
    status?: string;
    created_at: string;
}

interface IncomeReportProps {
    filters: {
        month: number;
        year: number;
        periodLabel: string;
    };
    summary: {
        totalIncome: number;
        verifiedCount: number;
        pendingCount: number;
    };
    payments: PaymentRecord[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Income Report', href: '/incomes' },
];

const MONTHS = [
    { value: 1, label: 'Januari' },
    { value: 2, label: 'Februari' },
    { value: 3, label: 'Maret' },
    { value: 4, label: 'April' },
    { value: 5, label: 'Mei' },
    { value: 6, label: 'Juni' },
    { value: 7, label: 'Juli' },
    { value: 8, label: 'Agustus' },
    { value: 9, label: 'September' },
    { value: 10, label: 'Oktober' },
    { value: 11, label: 'November' },
    { value: 12, label: 'Desember' },
];

export default function IncomeReportIndex({
    filters,
    summary,
    payments = [],
}: IncomeReportProps) {
    const [month, setMonth] = useState(filters.month);
    const [year, setYear] = useState(filters.year);

    const currentYear = new Date().getFullYear();
    const years = [currentYear - 1, currentYear, currentYear + 1];

    const formatRupiah = (amount: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);

    const handleFilterChange = (newMonth: number, newYear: number) => {
        setMonth(newMonth);
        setYear(newYear);
        router.get(
            '/incomes',
            { month: newMonth, year: newYear },
            { preserveState: true, replace: true },
        );
    };

    const exportPdfUrl = `/incomes/export-pdf?month=${month}&year=${year}`;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Laporan Pendapatan Bulanan" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header & Filter */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-6 shadow-xs lg:flex-row lg:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Laporan Pendapatan Bulanan
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Rekapitulasi pemasukan terverifikasi untuk periode{' '}
                            <span className="font-semibold text-foreground">
                                {filters.periodLabel}
                            </span>
                            .
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <select
                            value={month}
                            onChange={(e) =>
                                handleFilterChange(Number(e.target.value), year)
                            }
                            className="rounded-lg border bg-background px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-primary focus:outline-none"
                        >
                            {MONTHS.map((m) => (
                                <option key={m.value} value={m.value}>
                                    {m.label}
                                </option>
                            ))}
                        </select>

                        <select
                            value={year}
                            onChange={(e) =>
                                handleFilterChange(
                                    month,
                                    Number(e.target.value),
                                )
                            }
                            className="rounded-lg border bg-background px-3 py-2 text-sm font-medium focus:ring-2 focus:ring-primary focus:outline-none"
                        >
                            {years.map((y) => (
                                <option key={y} value={y}>
                                    {y}
                                </option>
                            ))}
                        </select>

                        <a
                            href={exportPdfUrl}
                            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-700"
                        >
                            <Download className="h-4 w-4" />
                            Ekspor PDF
                        </a>
                    </div>
                </div>

                {/* 3 Kartu Ringkasan */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                Total Pendapatan Bersih
                            </span>
                            <Wallet className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div className="mt-3">
                            <span className="text-2xl font-bold text-emerald-600">
                                {formatRupiah(summary.totalIncome)}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Periode {filters.periodLabel}
                        </p>
                    </div>

                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                Pembayaran Terverifikasi
                            </span>
                            <CheckCircle2 className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div className="mt-3">
                            <span className="text-3xl font-bold">
                                {summary.verifiedCount}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Transaksi lunas bulan ini
                        </p>
                    </div>

                    <div className="rounded-2xl border bg-card p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">
                                Menunggu Verifikasi
                            </span>
                            <Clock className="h-5 w-5 text-amber-500" />
                        </div>
                        <div className="mt-3">
                            <span className="text-3xl font-bold text-amber-600">
                                {summary.pendingCount}
                            </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Belum masuk total pendapatan
                        </p>
                    </div>
                </div>

                {/* Tabel Rincian Transaksi */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-6 py-3.5">No</th>
                                    <th className="px-6 py-3.5">
                                        Tanggal Transaksi
                                    </th>
                                    <th className="px-6 py-3.5">
                                        Referensi Tagihan
                                    </th>
                                    <th className="px-6 py-3.5">Metode</th>
                                    <th className="px-6 py-3.5 text-right">
                                        Nominal
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {payments.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-6 py-12 text-center text-muted-foreground"
                                        >
                                            <FileSpreadsheet className="mx-auto mb-2 h-8 w-8 opacity-40" />
                                            Belum ada pemasukan terverifikasi
                                            pada periode {filters.periodLabel}.
                                        </td>
                                    </tr>
                                ) : (
                                    payments.map((payment, index) => (
                                        <tr
                                            key={payment.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-6 py-4">
                                                {index + 1}
                                            </td>
                                            <td className="px-6 py-4 text-muted-foreground">
                                                {new Date(
                                                    payment.created_at,
                                                ).toLocaleDateString('id-ID', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </td>
                                            <td className="px-6 py-4 font-medium">
                                                INV-#
                                                {payment.invoice_id ??
                                                    payment.id}
                                            </td>
                                            <td className="px-6 py-4 uppercase text-muted-foreground">
                                                {payment.payment_method ??
                                                    'Transfer'}
                                            </td>
                                            <td className="px-6 py-4 text-right font-semibold text-emerald-600">
                                                {formatRupiah(
                                                    payment.amount ?? 0,
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
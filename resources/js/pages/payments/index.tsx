import { Head } from '@inertiajs/react';
import { ExternalLink, Eye, Receipt } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface Payment {
    id: number;
    amount: number;
    status: 'pending' | 'verified' | 'rejected';
    proof_url?: string | null;
    proof_path?: string | null;
    paid_at?: string | null;
    invoice?: {
        number?: string;
        tenancy?: {
            user?: { name: string };
            room?: { number: string };
        };
    } | null;
}

interface Props {
    payments?: Payment[];
}

const statusConfig: Record<
    Payment['status'],
    { label: string; className: string }
> = {
    pending: {
        label: 'Menunggu Verifikasi',
        className:
            'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
    },
    verified: {
        label: 'Terverifikasi',
        className:
            'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    },
    rejected: {
        label: 'Ditolak',
        className:
            'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
    },
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Pembayaran',
        href: '/payments',
    },
];

export default function PaymentsIndex({ payments = [] }: Props) {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [previewTitle, setPreviewTitle] = useState<string>('');

    const formatRupiah = (amount: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);

    const resolveProofUrl = (payment: Payment): string | null => {
        if (payment.proof_url) return payment.proof_url;
        if (payment.proof_path) return `/storage/${payment.proof_path}`;
        return null;
    };

    const openPreview = (url: string, title = 'Bukti Pembayaran') => {
        setPreviewUrl(url);
        setPreviewTitle(title);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Pembayaran" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Pembayaran
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Pantau dan verifikasi bukti pembayaran dari penghuni
                            kost.
                        </p>
                    </div>
                </div>

                {/* Tabel Data */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-6 py-3.5">Tagihan</th>
                                    <th className="px-6 py-3.5">Penghuni</th>
                                    <th className="px-6 py-3.5">Kamar</th>
                                    <th className="px-6 py-3.5">Nominal</th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5 text-right">
                                        Bukti Bayar
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {payments.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-6 py-12 text-center text-muted-foreground"
                                        >
                                            <Receipt className="mx-auto mb-2 h-8 w-8 opacity-40" />
                                            Belum ada data pembayaran.
                                        </td>
                                    </tr>
                                ) : (
                                    payments.map((payment) => {
                                        const proofUrl =
                                            resolveProofUrl(payment);
                                        const badge =
                                            statusConfig[payment.status];

                                        return (
                                            <tr
                                                key={payment.id}
                                                className="transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-6 py-4 font-medium">
                                                    {payment.invoice?.number ??
                                                        `#${payment.id}`}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {payment.invoice?.tenancy
                                                        ?.user?.name ?? '-'}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {payment.invoice?.tenancy
                                                        ?.room?.number ?? '-'}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-primary">
                                                    {formatRupiah(
                                                        payment.amount,
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.className}`}
                                                    >
                                                        {badge.label}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {proofUrl ? (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() =>
                                                                openPreview(
                                                                    proofUrl,
                                                                    `Bukti Bayar - ${payment.invoice?.number ?? `#${payment.id}`}`,
                                                                )
                                                            }
                                                            className="inline-flex items-center gap-1.5"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                            Lihat
                                                        </Button>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground">
                                                            -
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Preview Bukti Bayar */}
            <Dialog
                open={!!previewUrl}
                onOpenChange={(open) => !open && setPreviewUrl(null)}
            >
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{previewTitle}</DialogTitle>
                        <DialogDescription>
                            Periksa kejelasan nominal dan tanggal transfer pada
                            bukti pembayaran.
                        </DialogDescription>
                    </DialogHeader>

                    {previewUrl && (
                        <div className="flex max-h-[65vh] items-center justify-center overflow-auto rounded-lg border bg-muted/30 p-2">
                            <img
                                src={previewUrl}
                                alt={previewTitle}
                                className="max-h-[60vh] w-auto rounded-md object-contain"
                            />
                        </div>
                    )}

                    <DialogFooter className="gap-2 sm:justify-between">
                        {previewUrl && (
                            <a
                                href={previewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                            >
                                <ExternalLink className="h-4 w-4" />
                                Buka di Tab Baru
                            </a>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPreviewUrl(null)}
                        >
                            Tutup
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
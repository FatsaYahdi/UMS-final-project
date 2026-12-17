import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';

type PaymentStatus = 'pending' | 'approved' | 'rejected';

interface UserSummary {
    id: number;
    name: string;
    email?: string;
    role?: string;
}

interface RoomSummary {
    id: number;
    name?: string;
    room_number?: string;
    number?: string;
    code?: string;
}

interface TenancySummary {
    id: number;
    user_id?: number;
    user?: UserSummary | null;
    room?: RoomSummary | null;
}

interface InvoiceSummary {
    id: number;
    invoice_number?: string;
    code?: string;
    period?: string;
    month?: number | string;
    year?: number | string;
    due_date?: string | null;
    amount?: number | string | null;
    total_amount?: number | string | null;
    total?: number | string | null;
    status: string;
    tenancy?: TenancySummary | null;
}

interface PaymentItem {
    id: number;
    invoice_id: number;
    proof_path: string | null;
    status: PaymentStatus;
    paid_at: string | null;
    rejection_reason: string | null;
    verified_at: string | null;
    created_at?: string;
    invoice?: InvoiceSummary | null;
}

interface PaymentsPageProps {
    payments: PaymentItem[];
    invoices: InvoiceSummary[];
    auth?: {
        user?: UserSummary | null;
    };
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    [key: string]: unknown;
}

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

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
    pending: {
        label: 'Menunggu Verifikasi',
        className: 'bg-amber-500/15 text-amber-700 ring-amber-500/30 dark:text-amber-300',
    },
    approved: {
        label: 'Disetujui',
        className: 'bg-emerald-500/15 text-emerald-700 ring-emerald-500/30 dark:text-emerald-300',
    },
    rejected: {
        label: 'Ditolak',
        className: 'bg-rose-500/15 text-rose-700 ring-rose-500/30 dark:text-rose-300',
    },
};

function getTodayLocal(): string {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
}

function toDateInputValue(value?: string | null): string {
    if (!value) return getTodayLocal();
    return /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : getTodayLocal();
}

function formatDate(value?: string | null): string {
    if (!value) return '-';
    const parsed = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
    if (Number.isNaN(parsed.getTime())) return value;
    return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(parsed);
}

function formatRupiah(value?: number | string | null): string {
    if (value === null || value === undefined || value === '') return '-';
    const numeric = Number(value);
    if (Number.isNaN(numeric)) return '-';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(numeric);
}

function getInvoiceAmount(invoice?: InvoiceSummary | null): number | string | null {
    if (!invoice) return null;
    return invoice.amount ?? invoice.total_amount ?? invoice.total ?? null;
}

function getRoomLabel(invoice?: InvoiceSummary | null): string {
    const room = invoice?.tenancy?.room;
    if (!room) return '-';
    return room.room_number ?? room.name ?? room.number ?? room.code ?? `Kamar #${room.id}`;
}

function getInvoiceLabel(invoice?: InvoiceSummary | null): string {
    if (!invoice) return '-';
    if (invoice.invoice_number) return invoice.invoice_number;
    if (invoice.code) return invoice.code;
    if (invoice.period) return `Tagihan ${invoice.period}`;
    if (invoice.month && invoice.year) return `Tagihan ${invoice.month}/${invoice.year}`;
    return `Invoice #${invoice.id}`;
}

function getProofUrl(proofPath?: string | null): string | null {
    if (!proofPath) return null;
    if (proofPath.startsWith('http://') || proofPath.startsWith('https://')) {
        return proofPath;
    }
    return `/storage/${proofPath.replace(/^\/+/, '')}`;
}

export default function PaymentsIndex({ payments = [], invoices = [] }: PaymentsPageProps) {
    const { auth, flash } = usePage<PaymentsPageProps>().props;
    const isOwner = auth?.user?.role === 'owner';

    const createFileRef = useRef<HTMLInputElement | null>(null);
    const editFileRef = useRef<HTMLInputElement | null>(null);

    const [showUploadForm, setShowUploadForm] = useState(!isOwner && invoices.length > 0);
    const [createPreviewUrl, setCreatePreviewUrl] = useState<string | null>(null);
    const [editPreviewUrl, setEditPreviewUrl] = useState<string | null>(null);
    const [previewPayment, setPreviewPayment] = useState<PaymentItem | null>(null);
    const [editingPayment, setEditingPayment] = useState<PaymentItem | null>(null);
    const [rejectingPayment, setRejectingPayment] = useState<PaymentItem | null>(null);
    const [processingId, setProcessingId] = useState<number | null>(null);

    const createForm = useForm<{
        invoice_id: string;
        proof: File | null;
        paid_at: string;
    }>({
        invoice_id: '',
        proof: null,
        paid_at: getTodayLocal(),
    });

    const editForm = useForm<{
        _method: 'patch';
        paid_at: string;
        proof: File | null;
    }>({
        _method: 'patch',
        paid_at: getTodayLocal(),
        proof: null,
    });

    const rejectForm = useForm<{
        status: 'rejected';
        rejection_reason: string;
    }>({
        status: 'rejected',
        rejection_reason: '',
    });

    useEffect(() => {
        return () => {
            if (createPreviewUrl) URL.revokeObjectURL(createPreviewUrl);
        };
    }, [createPreviewUrl]);

    useEffect(() => {
        return () => {
            if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
        };
    }, [editPreviewUrl]);

    const pendingCount = payments.filter((p) => p.status === 'pending').length;
    const approvedCount = payments.filter((p) => p.status === 'approved').length;
    const rejectedCount = payments.filter((p) => p.status === 'rejected').length;

    const handleCreateFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        createForm.setData('proof', file);
        setCreatePreviewUrl(file ? URL.createObjectURL(file) : null);
    };

    const handleCreateSubmit = (e: FormEvent) => {
        e.preventDefault();
        createForm.post('/payments', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset();
                createForm.setData('paid_at', getTodayLocal());
                setCreatePreviewUrl(null);
                if (createFileRef.current) createFileRef.current.value = '';
                if (isOwner) setShowUploadForm(false);
            },
        });
    };

    const openEditModal = (payment: PaymentItem) => {
        editForm.clearErrors();
        editForm.setData({
            _method: 'patch',
            paid_at: toDateInputValue(payment.paid_at),
            proof: null,
        });
        setEditPreviewUrl(null);
        if (editFileRef.current) editFileRef.current.value = '';
        setEditingPayment(payment);
    };

    const closeEditModal = () => {
        setEditingPayment(null);
        setEditPreviewUrl(null);
        editForm.clearErrors();
    };

    const handleEditFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        editForm.setData('proof', file);
        setEditPreviewUrl(file ? URL.createObjectURL(file) : null);
    };

    const handleEditSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!editingPayment) return;

        editForm.post(`/payments/${editingPayment.id}`, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                closeEditModal();
            },
        });
    };

    const handleApprove = (payment: PaymentItem) => {
        if (!window.confirm(`Setujui bukti pembayaran untuk ${getInvoiceLabel(payment.invoice)}?`)) {
            return;
        }

        router.patch(
            `/payments/${payment.id}/verify`,
            { status: 'approved' },
            {
                preserveScroll: true,
                onStart: () => setProcessingId(payment.id),
                onFinish: () => setProcessingId(null),
            },
        );
    };

    const openRejectModal = (payment: PaymentItem) => {
        rejectForm.clearErrors();
        rejectForm.setData({
            status: 'rejected',
            rejection_reason: '',
        });
        setRejectingPayment(payment);
    };

    const closeRejectModal = () => {
        setRejectingPayment(null);
        rejectForm.clearErrors();
    };

    const handleRejectSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (!rejectingPayment) return;

        rejectForm.patch(`/payments/${rejectingPayment.id}/verify`, {
            preserveScroll: true,
            onSuccess: () => {
                closeRejectModal();
            },
        });
    };

    const handleDelete = (payment: PaymentItem) => {
        if (!window.confirm(`Hapus pembayaran untuk ${getInvoiceLabel(payment.invoice)}?`)) {
            return;
        }

        router.delete(`/payments/${payment.id}`, {
            preserveScroll: true,
            onStart: () => setProcessingId(payment.id),
            onFinish: () => setProcessingId(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Payments" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                            {isOwner ? 'Payments' : 'My Payments'}
                        </h1>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                            {isOwner
                                ? 'Kelola dan verifikasi bukti pembayaran dari penghuni kost.'
                                : 'Unggah bukti pembayaran tagihan dan pantau status verifikasinya.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowUploadForm((prev) => !prev)}
                        className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-amber-400"
                    >
                        {showUploadForm ? 'Tutup Form Upload' : 'Upload Bukti Bayar'}
                    </button>
                </div>

                {/* Flash Messages */}
                {flash?.success && (
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                        {flash.success}
                    </div>
                )}
                {flash?.error && (
                    <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
                        {flash.error}
                    </div>
                )}

                {/* Summary Cards */}
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
                        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Total Pembayaran</p>
                        <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{payments.length}</p>
                    </div>
                    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
                        <p className="text-xs font-medium text-amber-600 dark:text-amber-400">Menunggu Verifikasi</p>
                        <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{pendingCount}</p>
                    </div>
                    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
                        <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Disetujui</p>
                        <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{approvedCount}</p>
                    </div>
                    <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
                        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">Ditolak</p>
                        <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">{rejectedCount}</p>
                    </div>
                </div>

                {/* Upload Form */}
                {showUploadForm && (
                    <div className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70">
                        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                            Kirim Bukti Pembayaran
                        </h2>

                        {invoices.length === 0 ? (
                            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                                Tidak ada tagihan yang perlu dibayar saat ini.
                            </p>
                        ) : (
                            <form onSubmit={handleCreateSubmit} className="mt-4 grid gap-4 md:grid-cols-2">
                                <div className="md:col-span-2">
                                    <label
                                        htmlFor="invoice_id"
                                        className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                    >
                                        Pilih Tagihan
                                    </label>
                                    <select
                                        id="invoice_id"
                                        value={createForm.data.invoice_id}
                                        onChange={(e) => createForm.setData('invoice_id', e.target.value)}
                                        required
                                        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                    >
                                        <option value="">-- Pilih tagihan yang akan dibayar --</option>
                                        {invoices.map((invoice) => (
                                            <option key={invoice.id} value={invoice.id}>
                                                {getInvoiceLabel(invoice)} — {getRoomLabel(invoice)}
                                                {isOwner && invoice.tenancy?.user?.name
                                                    ? ` (${invoice.tenancy.user.name})`
                                                    : ''}{' '}
                                                — {formatRupiah(getInvoiceAmount(invoice))}
                                            </option>
                                        ))}
                                    </select>
                                    {createForm.errors.invoice_id && (
                                        <p className="mt-1 text-xs text-rose-500">{createForm.errors.invoice_id}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="paid_at"
                                        className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                    >
                                        Tanggal Bayar
                                    </label>
                                    <input
                                        id="paid_at"
                                        type="date"
                                        value={createForm.data.paid_at}
                                        onChange={(e) => createForm.setData('paid_at', e.target.value)}
                                        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                    />
                                    {createForm.errors.paid_at && (
                                        <p className="mt-1 text-xs text-rose-500">{createForm.errors.paid_at}</p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="proof"
                                        className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                    >
                                        Bukti Transfer (JPG, PNG, WEBP — maks. 2MB)
                                    </label>
                                    <input
                                        ref={createFileRef}
                                        id="proof"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleCreateFileChange}
                                        required
                                        className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 file:mr-3 file:rounded file:border-0 file:bg-amber-500 file:px-3 file:py-1 file:text-xs file:font-medium file:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                    />
                                    {createForm.errors.proof && (
                                        <p className="mt-1 text-xs text-rose-500">{createForm.errors.proof}</p>
                                    )}
                                </div>

                                {createPreviewUrl && (
                                    <div className="md:col-span-2">
                                        <p className="mb-1.5 text-xs text-zinc-500 dark:text-zinc-400">Preview Bukti:</p>
                                        <img
                                            src={createPreviewUrl}
                                            alt="Preview bukti pembayaran"
                                            className="max-h-52 rounded-lg border border-zinc-200 object-contain dark:border-zinc-700"
                                        />
                                    </div>
                                )}

                                <div className="flex items-center gap-3 md:col-span-2">
                                    <button
                                        type="submit"
                                        disabled={createForm.processing}
                                        className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-zinc-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {createForm.processing ? 'Mengirim...' : 'Kirim Bukti Pembayaran'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}

                {/* Payments Table */}
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/70">
                    <div className="border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
                        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                            Riwayat Pembayaran
                        </h2>
                    </div>

                    {payments.length === 0 ? (
                        <div className="px-5 py-12 text-center">
                            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                Belum ada data pembayaran.
                            </p>
                            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                                {invoices.length > 0
                                    ? 'Klik "Upload Bukti Bayar" untuk mengirim bukti pembayaran tagihanmu.'
                                    : 'Tagihan yang sudah dibayarkan akan muncul di sini.'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[780px] text-left text-sm">
                                <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-400">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Tagihan & Kamar</th>
                                        {isOwner && <th className="px-4 py-3 font-medium">Penghuni</th>}
                                        <th className="px-4 py-3 font-medium">Nominal</th>
                                        <th className="px-4 py-3 font-medium">Tanggal Bayar</th>
                                        <th className="px-4 py-3 font-medium">Bukti</th>
                                        <th className="px-4 py-3 font-medium">Status</th>
                                        <th className="px-4 py-3 text-right font-medium">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                                    {payments.map((payment) => {
                                        const badge = STATUS_BADGE[payment.status] ?? {
                                            label: payment.status,
                                            className: 'bg-zinc-500/15 text-zinc-600 ring-zinc-500/30 dark:text-zinc-300',
                                        };
                                        const proofUrl = getProofUrl(payment.proof_path);
                                        const isBusy = processingId === payment.id;
                                        const canEdit = isOwner || payment.status === 'pending';
                                        const canDelete = isOwner || payment.status === 'pending';

                                        return (
                                            <tr
                                                key={payment.id}
                                                className="align-top transition hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="font-medium text-zinc-900 dark:text-zinc-100">
                                                        {getInvoiceLabel(payment.invoice)}
                                                    </div>
                                                    <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                                        Kamar: {getRoomLabel(payment.invoice)}
                                                    </div>
                                                </td>
                                                {isOwner && (
                                                    <td className="px-4 py-3">
                                                        <div className="text-zinc-900 dark:text-zinc-100">
                                                            {payment.invoice?.tenancy?.user?.name ?? '-'}
                                                        </div>
                                                        <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                                            {payment.invoice?.tenancy?.user?.email ?? ''}
                                                        </div>
                                                    </td>
                                                )}
                                                <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">
                                                    {formatRupiah(getInvoiceAmount(payment.invoice))}
                                                </td>
                                                <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                                                    <div>{formatDate(payment.paid_at)}</div>
                                                    {payment.verified_at && (
                                                        <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                                            Diverifikasi: {formatDate(payment.verified_at)}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    {proofUrl ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => setPreviewPayment(payment)}
                                                            className="text-xs font-medium text-amber-600 hover:underline dark:text-amber-400"
                                                        >
                                                            Lihat Bukti
                                                        </button>
                                                    ) : (
                                                        <span className="text-xs text-zinc-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badge.className}`}
                                                    >
                                                        {badge.label}
                                                    </span>
                                                    {payment.status === 'rejected' && payment.rejection_reason && (
                                                        <p className="mt-1.5 max-w-[220px] text-xs text-rose-600 dark:text-rose-400">
                                                            Alasan: {payment.rejection_reason}
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <div className="flex flex-wrap justify-end gap-1.5">
                                                        {isOwner && payment.status === 'pending' && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    disabled={isBusy}
                                                                    onClick={() => handleApprove(payment)}
                                                                    className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-emerald-500 disabled:opacity-50"
                                                                >
                                                                    Approve
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    disabled={isBusy}
                                                                    onClick={() => openRejectModal(payment)}
                                                                    className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-rose-500 disabled:opacity-50"
                                                                >
                                                                    Reject
                                                                </button>
                                                            </>
                                                        )}

                                                        {canEdit && (
                                                            <button
                                                                type="button"
                                                                disabled={isBusy}
                                                                onClick={() => openEditModal(payment)}
                                                                className="rounded-md border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                                            >
                                                                Edit
                                                            </button>
                                                        )}

                                                        {canDelete && (
                                                            <button
                                                                type="button"
                                                                disabled={isBusy}
                                                                onClick={() => handleDelete(payment)}
                                                                className="rounded-md border border-rose-500/40 px-2.5 py-1 text-xs font-medium text-rose-600 transition hover:bg-rose-500/10 disabled:opacity-50 dark:text-rose-400"
                                                            >
                                                                Hapus
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Preview Bukti */}
            {previewPayment && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
                    onClick={() => setPreviewPayment(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-xl border border-zinc-700 bg-zinc-900 p-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-3 flex items-center justify-between gap-4">
                            <div>
                                <h3 className="text-sm font-semibold text-zinc-100">
                                    Bukti Pembayaran — {getInvoiceLabel(previewPayment.invoice)}
                                </h3>
                                <p className="text-xs text-zinc-400">
                                    Tanggal bayar: {formatDate(previewPayment.paid_at)}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPreviewPayment(null)}
                                className="rounded-md px-2.5 py-1 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
                            >
                                Tutup
                            </button>
                        </div>

                        {getProofUrl(previewPayment.proof_path) && (
                            <div className="flex flex-col items-center gap-3">
                                <img
                                    src={getProofUrl(previewPayment.proof_path) ?? undefined}
                                    alt="Bukti pembayaran"
                                    className="max-h-[70vh] w-auto rounded-lg object-contain"
                                />
                                <a
                                    href={getProofUrl(previewPayment.proof_path) ?? '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-medium text-amber-400 hover:underline"
                                >
                                    Buka gambar ukuran penuh di tab baru
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modal Edit Pembayaran */}
            {editingPayment && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
                    onClick={closeEditModal}
                >
                    <div
                        className="w-full max-w-md rounded-xl border border-zinc-700 bg-white p-5 dark:bg-zinc-900"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                            Edit Pembayaran — {getInvoiceLabel(editingPayment.invoice)}
                        </h3>

                        <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
                            <div>
                                <label
                                    htmlFor="edit_paid_at"
                                    className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                >
                                    Tanggal Bayar
                                </label>
                                <input
                                    id="edit_paid_at"
                                    type="date"
                                    value={editForm.data.paid_at}
                                    onChange={(e) => editForm.setData('paid_at', e.target.value)}
                                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                />
                                {editForm.errors.paid_at && (
                                    <p className="mt-1 text-xs text-rose-500">{editForm.errors.paid_at}</p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="edit_proof"
                                    className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                >
                                    Ganti Bukti Transfer (opsional)
                                </label>
                                <input
                                    ref={editFileRef}
                                    id="edit_proof"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleEditFileChange}
                                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-900 file:mr-3 file:rounded file:border-0 file:bg-amber-500 file:px-3 file:py-1 file:text-xs file:font-medium file:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                />
                                {editForm.errors.proof && (
                                    <p className="mt-1 text-xs text-rose-500">{editForm.errors.proof}</p>
                                )}
                            </div>

                            {editPreviewUrl && (
                                <img
                                    src={editPreviewUrl}
                                    alt="Preview bukti baru"
                                    className="max-h-44 rounded-lg border border-zinc-200 object-contain dark:border-zinc-700"
                                />
                            )}

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={closeEditModal}
                                    className="rounded-lg border border-zinc-300 px-3.5 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-lg bg-amber-500 px-3.5 py-1.5 text-sm font-medium text-zinc-950 hover:bg-amber-400 disabled:opacity-60"
                                >
                                    {editForm.processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Tolak Pembayaran (Owner) */}
            {rejectingPayment && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
                    onClick={closeRejectModal}
                >
                    <div
                        className="w-full max-w-md rounded-xl border border-zinc-700 bg-white p-5 dark:bg-zinc-900"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                            Tolak Pembayaran — {getInvoiceLabel(rejectingPayment.invoice)}
                        </h3>

                        <form onSubmit={handleRejectSubmit} className="mt-4 space-y-4">
                            <div>
                                <label
                                    htmlFor="rejection_reason"
                                    className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                >
                                    Alasan Penolakan
                                </label>
                                <textarea
                                    id="rejection_reason"
                                    rows={3}
                                    required
                                    maxLength={500}
                                    value={rejectForm.data.rejection_reason}
                                    onChange={(e) => rejectForm.setData('rejection_reason', e.target.value)}
                                    placeholder="Contoh: Nominal tidak sesuai atau foto bukti buram."
                                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                />
                                {rejectForm.errors.rejection_reason && (
                                    <p className="mt-1 text-xs text-rose-500">{rejectForm.errors.rejection_reason}</p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={closeRejectModal}
                                    className="rounded-lg border border-zinc-300 px-3.5 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={rejectForm.processing}
                                    className="rounded-lg bg-rose-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-rose-500 disabled:opacity-60"
                                >
                                    {rejectForm.processing ? 'Memproses...' : 'Tolak Pembayaran'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
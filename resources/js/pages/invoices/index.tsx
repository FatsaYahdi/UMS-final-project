import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Eye, Pencil, Plus, Trash2, X, Zap } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';

type InvoiceStatus = 'unpaid' | 'pending_verification' | 'paid' | 'overdue';

interface Room {
    id: number;
    room_number?: string;
    number?: string;
    name?: string;
    price?: number;
}

interface User {
    id: number;
    name: string;
    email: string;
}

interface Tenancy {
    id: number;
    user?: User;
    room?: Room;
}

interface Facility {
    id: number;
    name: string;
    price: number;
    description?: string | null;
}

interface InvoiceItem {
    id: number;
    invoice_id: number;
    facility_id: number | null;
    description: string;
    amount: number;
    facility?: Facility | null;
}

interface Invoice {
    id: number;
    tenancy_id: number;
    period: string;
    amount: number;
    due_date: string;
    status: InvoiceStatus;
    tenancy?: Tenancy;
    items?: InvoiceItem[];
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedInvoices {
    data: Invoice[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    total: number;
}

interface Summary {
    total_count: number;
    unpaid_amount: number;
    pending_count: number;
    paid_amount: number;
}

interface PageProps {
    invoices: PaginatedInvoices;
    tenancies: Tenancy[];
    facilities: Facility[];
    summary: Summary;
    isOwner: boolean;
    filters: { status: string };
    flash?: { success?: string; error?: string };
    [key: string]: unknown;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Invoices', href: '/invoices' },
];

const STATUS_META: Record<InvoiceStatus, { label: string; className: string }> = {
    unpaid: {
        label: 'Belum Bayar',
        className: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
    },
    pending_verification: {
        label: 'Menunggu Verifikasi',
        className: 'bg-amber-500/15 text-amber-300 border border-amber-500/30',
    },
    paid: {
        label: 'Lunas',
        className: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    },
    overdue: {
        label: 'Jatuh Tempo',
        className: 'bg-red-600/20 text-red-400 border border-red-500/40',
    },
};

function formatRupiah(value: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value || 0);
}

function formatPeriod(period: string): string {
    const [year, month] = period.split('-').map(Number);
    if (!year || !month) return period;
    return new Date(year, month - 1, 1).toLocaleDateString('id-ID', {
        month: 'long',
        year: 'numeric',
    });
}

function formatDate(dateString: string): string {
    const clean = (dateString || '').slice(0, 10);
    const [year, month, day] = clean.split('-').map(Number);
    if (!year || !month || !day) return dateString || '-';
    return new Date(year, month - 1, day).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function getRoomLabel(room?: Room): string {
    if (!room) return '-';
    return room.room_number || room.number || room.name || `#${room.id}`;
}

function getDefaultPeriodAndDue(): { period: string; dueDate: string } {
    const now = new Date();
    const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const due = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 10);
    const dueDate = `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${String(due.getDate()).padStart(2, '0')}`;
    return { period, dueDate };
}

export default function InvoicesIndex() {
    const { invoices, tenancies, facilities, summary, isOwner, filters, flash } =
        usePage<PageProps>().props;

    const [formOpen, setFormOpen] = useState(false);
    const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
    const [detailInvoice, setDetailInvoice] = useState<Invoice | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);

    const form = useForm<{
        tenancy_id: string;
        period: string;
        due_date: string;
        base_amount: string;
        facility_ids: number[];
        status: InvoiceStatus;
    }>({
        tenancy_id: '',
        period: getDefaultPeriodAndDue().period,
        due_date: getDefaultPeriodAndDue().dueDate,
        base_amount: '0',
        facility_ids: [],
        status: 'unpaid',
    });

    const selectedFacilitiesTotal = useMemo(
        () =>
            facilities
                .filter((facility) => form.data.facility_ids.includes(facility.id))
                .reduce((sum, facility) => sum + Number(facility.price || 0), 0),
        [facilities, form.data.facility_ids],
    );

    const baseAmountNum = Number(form.data.base_amount || 0);
    const computedTotal =
        (Number.isNaN(baseAmountNum) ? 0 : baseAmountNum) + selectedFacilitiesTotal;

    const openCreateModal = () => {
        const defaults = getDefaultPeriodAndDue();
        const firstTenancy = tenancies[0];
        setEditingInvoice(null);
        form.clearErrors();
        form.setData({
            tenancy_id: firstTenancy ? String(firstTenancy.id) : '',
            period: defaults.period,
            due_date: defaults.dueDate,
            base_amount: firstTenancy?.room?.price !== undefined ? String(firstTenancy.room.price) : '0',
            facility_ids: [],
            status: 'unpaid',
        });
        setFormOpen(true);
    };

    const openEditModal = (invoice: Invoice) => {
        const roomItem = invoice.items?.find((item) => item.facility_id === null);
        const facilityIds = (invoice.items ?? [])
            .filter((item) => item.facility_id !== null)
            .map((item) => item.facility_id as number);

        setEditingInvoice(invoice);
        form.clearErrors();
        form.setData({
            tenancy_id: String(invoice.tenancy_id),
            period: invoice.period,
            due_date: (invoice.due_date || '').slice(0, 10),
            base_amount: String(roomItem ? roomItem.amount : invoice.amount),
            facility_ids: facilityIds,
            status: invoice.status,
        });
        setFormOpen(true);
    };

    const handleTenancyChange = (tenancyId: string) => {
        const selected = tenancies.find((t) => String(t.id) === tenancyId);
        form.setData((prev) => ({
            ...prev,
            tenancy_id: tenancyId,
            base_amount:
                selected?.room?.price !== undefined ? String(selected.room.price) : prev.base_amount,
        }));
    };

    const toggleFacility = (facilityId: number) => {
        form.setData((prev) => {
            const exists = prev.facility_ids.includes(facilityId);
            return {
                ...prev,
                facility_ids: exists
                    ? prev.facility_ids.filter((id) => id !== facilityId)
                    : [...prev.facility_ids, facilityId],
            };
        });
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (editingInvoice) {
            form.put(`/invoices/${editingInvoice.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setFormOpen(false);
                    setEditingInvoice(null);
                },
            });
            return;
        }

        form.post('/invoices', {
            preserveScroll: true,
            onSuccess: () => {
                setFormOpen(false);
            },
        });
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        router.delete(`/invoices/${deleteTarget.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setIsDeleting(false),
        });
    };

    const handleGenerate = () => {
        setIsGenerating(true);
        router.post(
            '/invoices/generate',
            {},
            {
                preserveScroll: true,
                onFinish: () => setIsGenerating(false),
            },
        );
    };

    const handleStatusFilter = (status: string) => {
        router.get(
            '/invoices',
            status ? { status } : {},
            { preserveState: true, replace: true },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Invoices" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 text-foreground">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            {isOwner ? 'Tagihan Bulanan (Invoices)' : 'Tagihan Saya'}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {isOwner
                                ? 'Kelola tagihan sewa kamar penghuni beserta rincian fasilitas tambahan.'
                                : 'Lihat rincian tagihan kamar dan fasilitas Anda setiap bulan.'}
                        </p>
                    </div>

                    {isOwner && (
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={handleGenerate}
                                disabled={isGenerating}
                                className="inline-flex items-center gap-2 rounded-lg border border-border bg-muted px-4 py-2 text-sm font-medium text-foreground transition hover:bg-accent disabled:opacity-50"
                            >
                                <Zap className="h-4 w-4 text-amber-500" />
                                {isGenerating ? 'Memproses...' : 'Generate Bulan Ini'}
                            </button>
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                            >
                                <Plus className="h-4 w-4" />
                                Buat Tagihan
                            </button>
                        </div>
                    )}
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
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-border bg-card p-4 text-card-foreground">
                        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                            Total Tagihan
                        </p>
                        <p className="mt-2 text-2xl font-bold text-foreground">{summary.total_count}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-4 text-card-foreground">
                        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                            Belum Dibayar / Jatuh Tempo
                        </p>
                        <p className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-400">
                            {formatRupiah(summary.unpaid_amount)}
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-4 text-card-foreground">
                        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                            Menunggu Verifikasi
                        </p>
                        <p className="mt-2 text-2xl font-bold text-amber-600 dark:text-amber-300">
                            {summary.pending_count}
                        </p>
                    </div>
                    <div className="rounded-xl border border-border bg-card p-4 text-card-foreground">
                        <p className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                            Total Lunas
                        </p>
                        <p className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                            {formatRupiah(summary.paid_amount)}
                        </p>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <label htmlFor="status-filter" className="text-sm text-muted-foreground">
                            Filter Status:
                        </label>
                        <select
                            id="status-filter"
                            value={filters.status}
                            onChange={(e) => handleStatusFilter(e.target.value)}
                            className="rounded-lg border border-input bg-background px-3 py-1.5 text-sm text-foreground focus:border-ring focus:outline-none"
                        >
                            <option value="">Semua Status</option>
                            <option value="unpaid">Belum Bayar</option>
                            <option value="pending_verification">Menunggu Verifikasi</option>
                            <option value="paid">Lunas</option>
                            <option value="overdue">Jatuh Tempo</option>
                        </select>
                    </div>
                    <span className="text-xs text-muted-foreground">
                        Menampilkan {invoices.data.length} dari {invoices.total} tagihan
                    </span>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border bg-muted text-xs tracking-wider text-muted-foreground uppercase">
                                <tr>
                                    <th className="px-4 py-3">Periode</th>
                                    <th className="px-4 py-3">Kamar</th>
                                    {isOwner && <th className="px-4 py-3">Penghuni</th>}
                                    <th className="px-4 py-3">Rincian</th>
                                    <th className="px-4 py-3">Total</th>
                                    <th className="px-4 py-3">Jatuh Tempo</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {invoices.data.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={isOwner ? 8 : 7}
                                            className="px-4 py-12 text-center text-muted-foreground"
                                        >
                                            Belum ada data tagihan.{' '}
                                            {isOwner
                                                ? 'Pastikan sudah ada tenancy aktif, lalu klik "+ Buat Tagihan" atau "Generate Bulan Ini".'
                                                : 'Tagihan Anda akan tampil di sini saat diterbitkan oleh pemilik kost.'}
                                        </td>
                                    </tr>
                                ) : (
                                    invoices.data.map((invoice) => {
                                        const meta = STATUS_META[invoice.status];
                                        const itemsCount = invoice.items?.length ?? 0;

                                        return (
                                            <tr
                                                key={invoice.id}
                                                className="transition hover:bg-accent/50"
                                            >
                                                <td className="px-4 py-3 font-medium text-foreground">
                                                    {formatPeriod(invoice.period)}
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {getRoomLabel(invoice.tenancy?.room)}
                                                </td>
                                                {isOwner && (
                                                    <td className="px-4 py-3 text-muted-foreground">
                                                        {invoice.tenancy?.user?.name ?? '-'}
                                                    </td>
                                                )}
                                                <td className="px-4 py-3 text-xs text-muted-foreground">
                                                    {itemsCount > 0 ? `${itemsCount} item` : 'Belum dirinci'}
                                                </td>
                                                <td className="px-4 py-3 font-semibold text-indigo-600 dark:text-indigo-400">
                                                    {formatRupiah(invoice.amount)}
                                                </td>
                                                <td className="px-4 py-3 text-muted-foreground">
                                                    {formatDate(invoice.due_date)}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${meta.className}`}
                                                    >
                                                        {meta.label}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setDetailInvoice(invoice)}
                                                            title="Lihat rincian tagihan"
                                                            className="rounded-lg border border-border p-1.5 text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>

                                                        {isOwner ? (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEditModal(invoice)}
                                                                    title="Edit tagihan"
                                                                    className="rounded-lg border border-border p-1.5 text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"
                                                                >
                                                                    <Pencil className="h-4 w-4" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setDeleteTarget(invoice)}
                                                                    title="Hapus tagihan"
                                                                    className="rounded-lg border border-rose-500/40 p-1.5 text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </>
                                                        ) : (
                                                            (invoice.status === 'unpaid' ||
                                                                invoice.status === 'overdue') && (
                                                                <Link
                                                                    href="/payments"
                                                                    className="rounded-lg bg-primary px-3 py-1 text-xs font-medium text-primary-foreground transition hover:opacity-90"
                                                                >
                                                                    Bayar
                                                                </Link>
                                                            )
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {invoices.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-end gap-1.5 border-t border-border px-4 py-3">
                            {invoices.links.map((link, index) => {
                                const label = link.label
                                    .replace('&laquo;', '«')
                                    .replace('&raquo;', '»');

                                return (
                                    <button
                                        key={`${label}-${index}`}
                                        type="button"
                                        disabled={!link.url}
                                        onClick={() =>
                                            link.url &&
                                            router.get(
                                                link.url,
                                                {},
                                                { preserveState: true, preserveScroll: true },
                                            )
                                        }
                                        className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                                            link.active
                                                ? 'bg-primary text-primary-foreground'
                                                : link.url
                                                  ? 'border border-border text-foreground hover:bg-accent'
                                                  : 'cursor-not-allowed border border-border text-muted-foreground opacity-60'
                                        }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Create / Edit (Owner) */}
            {formOpen && isOwner && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                    onClick={() => setFormOpen(false)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-border bg-background p-6 text-foreground shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-border pb-3">
                            <h2 className="text-lg font-semibold text-foreground">
                                {editingInvoice ? 'Edit Tagihan' : 'Buat Tagihan Baru'}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setFormOpen(false)}
                                className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                            {!editingInvoice && (
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-foreground">
                                        Penghuni / Kamar (Tenancy Aktif)
                                    </label>
                                    {tenancies.length === 0 ? (
                                        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
                                            Belum ada tenancy aktif. Tambahkan data penyewa aktif di
                                            menu <Link href="/tenancies" className="underline">Tenancies</Link> terlebih dahulu.
                                        </div>
                                    ) : (
                                        <select
                                            value={form.data.tenancy_id}
                                            onChange={(e) => handleTenancyChange(e.target.value)}
                                            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
                                            required
                                        >
                                            <option value="">-- Pilih Penghuni --</option>
                                            {tenancies.map((t) => (
                                                <option key={t.id} value={t.id}>
                                                    {t.user?.name ?? 'Penghuni'} — Kamar{' '}
                                                    {getRoomLabel(t.room)} (
                                                    {formatRupiah(Number(t.room?.price ?? 0))})
                                                </option>
                                            ))}
                                        </select>
                                    )}
                                    {form.errors.tenancy_id && (
                                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                                            {form.errors.tenancy_id}
                                        </p>
                                    )}
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-foreground">
                                        Periode (YYYY-MM)
                                    </label>
                                    <input
                                        type="month"
                                        value={form.data.period}
                                        onChange={(e) => form.setData('period', e.target.value)}
                                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
                                        required
                                    />
                                    {form.errors.period && (
                                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                                            {form.errors.period}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-foreground">
                                        Jatuh Tempo
                                    </label>
                                    <input
                                        type="date"
                                        value={form.data.due_date}
                                        onChange={(e) => form.setData('due_date', e.target.value)}
                                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
                                        required
                                    />
                                    {form.errors.due_date && (
                                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                                            {form.errors.due_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-foreground">
                                    Biaya Sewa Kamar (Rp)
                                </label>
                                <input
                                    type="number"
                                    min={0}
                                    step={1}
                                    value={form.data.base_amount}
                                    onChange={(e) => form.setData('base_amount', e.target.value)}
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
                                    required
                                />
                                {form.errors.base_amount && (
                                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                                        {form.errors.base_amount}
                                    </p>
                                )}
                            </div>

                            {/* Pilihan Fasilitas Tambahan */}
                            <div>
                                <label className="mb-2 block text-sm font-medium text-foreground">
                                    Fasilitas Tambahan (Rincian Tagihan)
                                </label>
                                {facilities.length === 0 ? (
                                    <p className="rounded-lg border border-border bg-muted p-3 text-xs text-muted-foreground">
                                        Belum ada fasilitas aktif.
                                    </p>
                                ) : (
                                    <div className="max-h-44 space-y-2 overflow-y-auto rounded-lg border border-border bg-background p-3">
                                        {facilities.map((facility) => {
                                            const checked = form.data.facility_ids.includes(
                                                facility.id,
                                            );
                                            return (
                                                <label
                                                    key={facility.id}
                                                    className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm transition hover:bg-accent"
                                                >
                                                    <span className="flex items-center gap-2.5">
                                                        <input
                                                            type="checkbox"
                                                            checked={checked}
                                                            onChange={() =>
                                                                toggleFacility(facility.id)
                                                            }
                                                            className="h-4 w-4 rounded border-input accent-primary"
                                                        />
                                                        <span className="text-foreground">
                                                            {facility.name}
                                                        </span>
                                                    </span>
                                                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                                                        {formatRupiah(facility.price)}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                                {form.errors.facility_ids && (
                                    <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                                        {form.errors.facility_ids}
                                    </p>
                                )}
                            </div>

                            {editingInvoice && (
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-foreground">
                                        Status Tagihan
                                    </label>
                                    <select
                                        value={form.data.status}
                                        onChange={(e) =>
                                            form.setData('status', e.target.value as InvoiceStatus)
                                        }
                                        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus:border-ring focus:outline-none"
                                    >
                                        <option value="unpaid">Belum Bayar</option>
                                        <option value="pending_verification">
                                            Menunggu Verifikasi
                                        </option>
                                        <option value="paid">Lunas</option>
                                        <option value="overdue">Jatuh Tempo</option>
                                    </select>
                                    {form.errors.status && (
                                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                                            {form.errors.status}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Ringkasan Total Otomatis */}
                            <div className="space-y-1 rounded-lg border border-border bg-muted/50 p-3 text-sm">
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Sewa Kamar</span>
                                    <span>{formatRupiah(Number.isNaN(baseAmountNum) ? 0 : baseAmountNum)}</span>
                                </div>
                                <div className="flex justify-between text-muted-foreground">
                                    <span>Fasilitas ({form.data.facility_ids.length} dipilih)</span>
                                    <span>{formatRupiah(selectedFacilitiesTotal)}</span>
                                </div>
                                <div className="flex justify-between border-t border-border pt-2 font-semibold text-foreground">
                                    <span>Total Tagihan</span>
                                    <span className="text-indigo-600 dark:text-indigo-400">
                                        {formatRupiah(computedTotal)}
                                    </span>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setFormOpen(false)}
                                    className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-accent"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={
                                        form.processing || (!editingInvoice && tenancies.length === 0)
                                    }
                                    className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                                >
                                    {form.processing
                                        ? 'Menyimpan...'
                                        : editingInvoice
                                          ? 'Simpan Perubahan'
                                          : 'Buat Tagihan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Rincian Tagihan */}
            {detailInvoice && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                    onClick={() => setDetailInvoice(null)}
                >
                    <div
                        className="w-full max-w-md rounded-xl border border-border bg-background p-6 text-foreground shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-border pb-3">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Rincian Tagihan
                                </h2>
                                <p className="text-xs text-muted-foreground">
                                    {formatPeriod(detailInvoice.period)} — Kamar{' '}
                                    {getRoomLabel(detailInvoice.tenancy?.room)}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDetailInvoice(null)}
                                className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-2 text-sm">
                            <div className="flex justify-between text-muted-foreground">
                                <span>Penghuni</span>
                                <span className="text-foreground">
                                    {detailInvoice.tenancy?.user?.name ?? '-'}
                                </span>
                            </div>
                            <div className="flex justify-between text-muted-foreground">
                                <span>Jatuh Tempo</span>
                                <span className="text-foreground">
                                    {formatDate(detailInvoice.due_date)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-muted-foreground">
                                <span>Status</span>
                                <span
                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_META[detailInvoice.status].className}`}
                                >
                                    {STATUS_META[detailInvoice.status].label}
                                </span>
                            </div>
                        </div>

                        <div className="mt-4 rounded-lg border border-border bg-muted/50 p-3">
                            <p className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                Komponen Tagihan
                            </p>
                            {detailInvoice.items && detailInvoice.items.length > 0 ? (
                                <ul className="space-y-2 text-sm">
                                    {detailInvoice.items.map((item) => (
                                        <li
                                            key={item.id}
                                            className="flex items-center justify-between gap-2"
                                        >
                                            <span className="text-foreground">
                                                {item.description}
                                            </span>
                                            <span className="font-medium text-foreground">
                                                {formatRupiah(item.amount)}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-xs text-muted-foreground">
                                    Belum ada rincian item terpisah untuk tagihan ini.
                                </p>
                            )}
                            <div className="mt-3 flex items-center justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                                <span>Total</span>
                                <span className="text-indigo-600 dark:text-indigo-400">
                                    {formatRupiah(detailInvoice.amount)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-4 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setDetailInvoice(null)}
                                className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-accent"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Hapus */}
            {deleteTarget && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
                    onClick={() => setDeleteTarget(null)}
                >
                    <div
                        className="w-full max-w-sm rounded-xl border border-border bg-background p-6 text-foreground shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 className="text-lg font-semibold text-foreground">Hapus Tagihan?</h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Tagihan periode{' '}
                            <span className="font-medium text-foreground">
                                {formatPeriod(deleteTarget.period)}
                            </span>{' '}
                            sebesar{' '}
                            <span className="font-medium text-foreground">
                                {formatRupiah(deleteTarget.amount)}
                            </span>{' '}
                            akan dihapus beserta rinciannya.
                        </p>
                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                className="rounded-lg border border-border px-4 py-2 text-sm text-foreground hover:bg-accent"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={handleDelete}
                                className="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground hover:opacity-90 disabled:opacity-50"
                            >
                                {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
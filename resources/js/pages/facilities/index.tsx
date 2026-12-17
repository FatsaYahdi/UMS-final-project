import { Head, router, useForm } from '@inertiajs/react';
import { Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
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

interface Facility {
    id: number;
    name: string;
    price: number;
    description: string | null;
    is_active: boolean;
}

interface Props {
    facilities: Facility[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Facilities & Fees', href: '/facilities' },
];

export default function FacilitiesIndex({ facilities }: Props) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Facility | null>(null);
    const [deletingItem, setDeletingItem] = useState<Facility | null>(null);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm<{
            name: string;
            price: string;
            description: string;
            is_active: boolean;
        }>({
            name: '',
            price: '',
            description: '',
            is_active: true,
        });

    const formatRupiah = (amount: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);

    const openCreateModal = () => {
        setEditingItem(null);
        clearErrors();
        reset();
        setIsModalOpen(true);
    };

    const openEditModal = (facility: Facility) => {
        setEditingItem(facility);
        clearErrors();
        setData({
            name: facility.name,
            price: String(facility.price),
            description: facility.description ?? '',
            is_active: Boolean(facility.is_active),
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingItem(null);
        reset();
    };

    const handlePriceChange = (raw: string) => {
        const digitsOnly = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
        setData('price', digitsOnly);
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (editingItem) {
            put(`/facilities/${editingItem.id}`, {
                onSuccess: () => closeModal(),
            });
        } else {
            post('/facilities', {
                onSuccess: () => closeModal(),
            });
        }
    };

    const confirmDelete = () => {
        if (!deletingItem) return;

        router.delete(`/facilities/${deletingItem.id}`, {
            onSuccess: () => setDeletingItem(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Facilities & Additional Fees" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Fasilitas & Biaya Tambahan
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola layanan tambahan kost (WiFi, Laundry, Listrik,
                            Parkir) untuk rincian tagihan bulanan.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-xs transition hover:bg-primary/90"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Fasilitas
                    </button>
                </div>

                {/* Tabel Data */}
                <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b bg-muted/50 text-xs font-semibold uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-6 py-3.5">Nama Fasilitas</th>
                                    <th className="px-6 py-3.5">Biaya / Bulan</th>
                                    <th className="px-6 py-3.5">Keterangan</th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {facilities.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-6 py-12 text-center text-muted-foreground"
                                        >
                                            <Sparkles className="mx-auto mb-2 h-8 w-8 opacity-40" />
                                            Belum ada data fasilitas atau biaya
                                            tambahan.
                                        </td>
                                    </tr>
                                ) : (
                                    facilities.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-6 py-4 font-medium">
                                                {item.name}
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-primary">
                                                {formatRupiah(item.price)}
                                            </td>
                                            <td className="max-w-xs truncate px-6 py-4 text-muted-foreground">
                                                {item.description || '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                        item.is_active
                                                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                                                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                                    }`}
                                                >
                                                    {item.is_active
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="inline-flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(item)
                                                        }
                                                        className="rounded-lg border p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                                        title="Edit"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeletingItem(item)
                                                        }
                                                        className="rounded-lg border p-2 text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-950/50"
                                                        title="Hapus"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Form Tambah / Edit */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-bold">
                                {editingItem
                                    ? 'Edit Fasilitas'
                                    : 'Tambah Fasilitas Baru'}
                            </h2>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="rounded-lg p-1 text-muted-foreground hover:bg-muted"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            noValidate
                            className="space-y-4"
                        >
                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Nama Fasilitas / Biaya
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="Contoh: WiFi High Speed"
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Tarif per Bulan (Rp)
                                </label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={data.price}
                                    onChange={(e) =>
                                        handlePriceChange(e.target.value)
                                    }
                                    placeholder="Contoh: 50000"
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                                />
                                {data.price !== '' && (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Terbaca: {formatRupiah(Number(data.price))}
                                    </p>
                                )}
                                {errors.price && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.price}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium">
                                    Keterangan (Opsional)
                                </label>
                                <textarea
                                    rows={3}
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    placeholder="Deskripsi singkat fasilitas..."
                                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    id="is_active"
                                    type="checkbox"
                                    checked={data.is_active}
                                    onChange={(e) =>
                                        setData('is_active', e.target.checked)
                                    }
                                    className="h-4 w-4 rounded border-gray-300"
                                />
                                <label
                                    htmlFor="is_active"
                                    className="text-sm font-medium"
                                >
                                    Fasilitas Aktif (Tersedia untuk tagihan)
                                </label>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-muted"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Hapus */}
            <Dialog
                open={!!deletingItem}
                onOpenChange={(open) => !open && setDeletingItem(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            Hapus Fasilitas "{deletingItem?.name}"?
                        </DialogTitle>
                        <DialogDescription>
                            Tindakan ini permanen dan data fasilitas akan
                            dihapus dari daftar.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingItem(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={confirmDelete}
                        >
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
import { Head, router, useForm } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Plus } from 'lucide-react';

interface Room {
    id: number;
    number: string;
    price: number;
    status: 'available' | 'occupied' | 'maintenance';
    notes: string | null;
    active_tenancy?: {
        user: { name: string };
    } | null;
}

const statusLabels: Record<Room['status'], string> = {
    available: 'Tersedia',
    occupied: 'Terisi',
    maintenance: 'Perbaikan',
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Kamar',
        href: '/rooms',
    },
];

export default function RoomsIndex({ rooms }: { rooms: Room[] }) {
    const [editingRoom, setEditingRoom] = useState<Room | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [deletingRoom, setDeletingRoom] = useState<Room | null>(null);

    const { data, setData, post, patch, processing, errors, reset, clearErrors } = useForm({
        number: '',
        price: '',
        status: 'available' as Room['status'],
        notes: '',
    });

    const formatRupiah = (amount: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(amount);

    const handlePriceChange = (raw: string) => {
        const digitsOnly = raw.replace(/[^0-9]/g, '');
        setData('price', digitsOnly);
    };

    const openCreate = () => {
        setEditingRoom(null);
        reset();
        clearErrors();
        setFormOpen(true);
    };

    const openEdit = (room: Room) => {
        setEditingRoom(room);
        clearErrors();
        setData({
            number: room.number,
            price: String(room.price),
            status: room.status,
            notes: room.notes ?? '',
        });
        setFormOpen(true);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        const opts = {
            onSuccess: () => {
                setFormOpen(false);
                reset();
            },
        };

        if (editingRoom) {
            patch(route('rooms.update', editingRoom.id), opts);
        } else {
            post(route('rooms.store'), opts);
        }
    };

    const confirmDelete = () => {
        if (!deletingRoom) return;

        router.delete(route('rooms.destroy', deletingRoom.id), {
            onSuccess: () => setDeletingRoom(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kamar" />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Ruangan / Kamar
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola daftar kamar kost beserta harga sewa dan ketersediaannya.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-xs transition hover:bg-primary/90"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Kamar
                    </button>
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 border-b">
                            <tr>
                                <th className="p-3">Nomor Kamar</th>
                                <th className="p-3">Harga / Bulan</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Penghuni</th>
                                <th className="p-3">Keterangan</th>
                                <th className="p-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rooms.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-muted-foreground p-6 text-center">
                                        Belum ada data kamar.
                                    </td>
                                </tr>
                            ) : (
                                rooms.map((room) => (
                                    <tr key={room.id} className="border-b last:border-0">
                                        <td className="p-3 font-medium">{room.number}</td>
                                        <td className="p-3">Rp {room.price.toLocaleString('id-ID')}</td>
                                        <td className="p-3">{statusLabels[room.status]}</td>
                                        <td className="p-3">{room.active_tenancy?.user.name ?? '-'}</td>
                                        <td className="text-muted-foreground p-3">{room.notes ?? '-'}</td>
                                        <td className="space-x-2 p-3 text-right">
                                            <Button size="sm" variant="outline" onClick={() => openEdit(room)}>
                                                Edit
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="destructive"
                                                onClick={() => setDeletingRoom(room)}
                                            >
                                                Hapus
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Tambah / Edit */}
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {editingRoom ? `Edit Kamar ${editingRoom.number}` : 'Tambah Kamar Baru'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingRoom
                                ? 'Perbarui detail kamar dan status ketersediaan.'
                                : 'Masukkan informasi kamar baru.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submit} noValidate className="grid gap-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="number">Nomor Kamar</Label>
                            <Input
                                id="number"
                                value={data.number}
                                onChange={(e) => setData('number', e.target.value)}
                                placeholder="Contoh: K-01"
                            />
                            <InputError message={errors.number} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="price">Harga Sewa per Bulan (Rp)</Label>
                            <Input
                                id="price"
                                type="text"
                                inputMode="numeric"
                                value={data.price}
                                onChange={(e) => handlePriceChange(e.target.value)}
                                placeholder="Contoh: 1000000"
                            />
                            {data.price !== '' && (
                                <p className="text-xs text-muted-foreground">
                                    Terbaca: {formatRupiah(Number(data.price))}
                                </p>
                            )}
                            <InputError message={errors.price} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="status">Status</Label>
                            <select
                                id="status"
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value as Room['status'])}
                                className="border-input bg-background rounded-md border px-3 py-2 text-sm"
                            >
                                <option value="available">Tersedia</option>
                                <option value="occupied">Terisi</option>
                                <option value="maintenance">Perbaikan</option>
                            </select>
                            <InputError message={errors.status} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="notes">Keterangan (Opsional)</Label>
                            <Input
                                id="notes"
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                placeholder="Contoh: AC, WiFi, kamar mandi dalam"
                            />
                            <InputError message={errors.notes} />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                                Batal
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing
                                    ? 'Menyimpan...'
                                    : editingRoom
                                      ? 'Perbarui'
                                      : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Modal Konfirmasi Hapus */}
            <Dialog open={!!deletingRoom} onOpenChange={(open) => !open && setDeletingRoom(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus Kamar {deletingRoom?.number}?</DialogTitle>
                        <DialogDescription>
                            Tindakan ini permanen. Kamar yang memiliki riwayat penyewaan tidak dapat dihapus.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setDeletingRoom(null)}>
                            Batal
                        </Button>
                        <Button type="button" variant="destructive" onClick={confirmDelete}>
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
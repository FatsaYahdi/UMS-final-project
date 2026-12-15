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

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Rooms',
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
            <Head title="Rooms" />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Ruangan
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola daftar ruangan kost.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-xs transition hover:bg-primary/90"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Ruangan
                    </button>
                </div>

                <div className="overflow-x-auto rounded-xl border">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-muted/50 border-b">
                            <tr>
                                <th className="p-3">Number</th>
                                <th className="p-3">Price</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Tenant</th>
                                <th className="p-3">Notes</th>
                                <th className="p-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rooms.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-muted-foreground p-6 text-center">
                                        No rooms yet.
                                    </td>
                                </tr>
                            ) : (
                                rooms.map((room) => (
                                    <tr key={room.id} className="border-b last:border-0">
                                        <td className="p-3 font-medium">{room.number}</td>
                                        <td className="p-3">Rp {room.price.toLocaleString('id-ID')}</td>
                                        <td className="p-3 capitalize">{room.status}</td>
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
                                                Delete
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create / Edit Modal */}
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{editingRoom ? `Edit Room ${editingRoom.number}` : 'Add Room'}</DialogTitle>
                        <DialogDescription>
                            {editingRoom ? 'Update room details and availability.' : 'Create new room entry.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submit} className="grid gap-4">
                        <div className="grid gap-1.5">
                            <Label htmlFor="number">Room Number</Label>
                            <Input
                                id="number"
                                value={data.number}
                                onChange={(e) => setData('number', e.target.value)}
                                placeholder="K-01"
                            />
                            <InputError message={errors.number} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="price">Monthly Price (IDR)</Label>
                            <Input
                                id="price"
                                type="number"
                                value={data.price}
                                onChange={(e) => setData('price', e.target.value)}
                                placeholder="1000000"
                            />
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
                                <option value="available">Available</option>
                                <option value="occupied">Occupied</option>
                                <option value="maintenance">Maintenance</option>
                            </select>
                            <InputError message={errors.status} />
                        </div>

                        <div className="grid gap-1.5">
                            <Label htmlFor="notes">Notes</Label>
                            <Input
                                id="notes"
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                                placeholder="AC, WiFi, inside bathroom"
                            />
                            <InputError message={errors.notes} />
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {editingRoom ? 'Update' : 'Save'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirm Modal */}
            <Dialog open={!!deletingRoom} onOpenChange={(open) => !open && setDeletingRoom(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete Room {deletingRoom?.number}?</DialogTitle>
                        <DialogDescription>
                            Action permanent. Rooms with tenancy history cannot be deleted.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setDeletingRoom(null)}>
                            Cancel
                        </Button>
                        <Button type="button" variant="destructive" onClick={confirmDelete}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

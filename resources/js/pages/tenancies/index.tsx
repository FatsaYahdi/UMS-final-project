import { Head, router, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler, useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import InputError from '@/components/input-error';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { AlertCircle, CheckCircle2, DoorClosed, Pencil, Plus, Trash2 } from 'lucide-react';

interface ActiveRef {
    id: number;
    user_id: number;
    room_id: number;
}

interface TenantOption {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    active_tenancy?: ActiveRef | null;
}

interface RoomOption {
    id: number;
    number: string;
    price: number;
    status: 'available' | 'occupied' | 'maintenance';
    active_tenancy?: ActiveRef | null;
}

interface Tenancy {
    id: number;
    user_id: number;
    room_id: number;
    start_date: string;
    end_date: string | null;
    is_active: boolean;
    user: {
        id: number;
        name: string;
        email: string;
        phone: string | null;
    };
    room: {
        id: number;
        number: string;
        price: number;
        status: 'available' | 'occupied' | 'maintenance';
    };
}

interface PageProps {
    tenancies: Tenancy[];
    tenants: TenantOption[];
    rooms: RoomOption[];
    flash?: {
        success?: string | null;
        error?: string | null;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Sewa Kamar', href: '/tenancies' },
];

const getTodayDate = (): string => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

const toDateInput = (raw: string | null): string => (raw ? raw.slice(0, 10) : '');

const formatDate = (raw: string | null): string => {
    if (!raw) return '-';
    const [year, month, day] = raw.slice(0, 10).split('-').map(Number);
    if (!year || !month || !day) return raw;
    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(new Date(year, month - 1, day));
};

const formatRupiah = (amount: number): string =>
    new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount);

const roomStatusLabel: Record<RoomOption['status'], string> = {
    available: 'Tersedia',
    occupied: 'Terisi',
    maintenance: 'Perbaikan',
};

export default function TenanciesIndex({ tenancies, tenants, rooms }: PageProps) {
    const { props } = usePage<{ flash?: { success?: string | null; error?: string | null } }>();
    const flash = props.flash;

    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Tenancy | null>(null);
    const [ending, setEnding] = useState<Tenancy | null>(null);
    const [deleting, setDeleting] = useState<Tenancy | null>(null);
    const [endDateInput, setEndDateInput] = useState(getTodayDate());
    const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
    const [search, setSearch] = useState('');

    const { data, setData, post, patch, processing, errors, reset, clearErrors } = useForm({
        user_id: '',
        room_id: '',
        start_date: getTodayDate(),
        end_date: '',
        is_active: true as boolean,
    });

    const filteredTenancies = useMemo(() => {
        const keyword = search.trim().toLowerCase();
        return tenancies.filter((item) => {
            if (filter === 'active' && !item.is_active) return false;
            if (filter === 'inactive' && item.is_active) return false;
            if (!keyword) return true;
            return (
                item.user.name.toLowerCase().includes(keyword)
                || item.user.email.toLowerCase().includes(keyword)
                || item.room.number.toLowerCase().includes(keyword)
            );
        });
    }, [tenancies, filter, search]);

    const activeCount = useMemo(
        () => tenancies.filter((t) => t.is_active).length,
        [tenancies],
    );
    const availableRoomsCount = useMemo(
        () => rooms.filter((r) => r.status === 'available' && !r.active_tenancy).length,
        [rooms],
    );

    const openCreate = () => {
        setEditing(null);
        clearErrors();
        setData({
            user_id: '',
            room_id: '',
            start_date: getTodayDate(),
            end_date: '',
            is_active: true,
        });
        setFormOpen(true);
    };

    const openEdit = (tenancy: Tenancy) => {
        setEditing(tenancy);
        clearErrors();
        setData({
            user_id: String(tenancy.user_id),
            room_id: String(tenancy.room_id),
            start_date: toDateInput(tenancy.start_date),
            end_date: toDateInput(tenancy.end_date),
            is_active: tenancy.is_active,
        });
        setFormOpen(true);
    };

    const handleSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editing) {
            patch(`/tenancies/${editing.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    setFormOpen(false);
                    setEditing(null);
                    reset();
                },
            });
            return;
        }

        post('/tenancies', {
            preserveScroll: true,
            onSuccess: () => {
                setFormOpen(false);
                reset();
            },
        });
    };

    const handleEndTenancy = () => {
        if (!ending) return;
        router.patch(
            `/tenancies/${ending.id}`,
            { is_active: false, end_date: endDateInput || getTodayDate() },
            {
                preserveScroll: true,
                onSuccess: () => setEnding(null),
            },
        );
    };

    const handleDelete = () => {
        if (!deleting) return;
        router.delete(`/tenancies/${deleting.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleting(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Sewa Kamar" />

            <div className="flex h-full flex-1 flex-col gap-5 rounded-xl p-4 md:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">Manajemen Sewa Kamar</h1>
                        <p className="text-sm text-muted-foreground">
                            Kelola penempatan penghuni ke kamar dan status aktif masa sewa.
                        </p>
                    </div>
                    <Button onClick={openCreate} className="gap-2">
                        <Plus className="h-4 w-4" />
                        Tambah Sewa
                    </Button>
                </div>

                {flash?.success && (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}

                {flash?.error && (
                    <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{flash.error}</span>
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-sm text-muted-foreground">Total Data Sewa</p>
                        <p className="mt-1 text-2xl font-semibold">{tenancies.length}</p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-sm text-muted-foreground">Sewa Aktif</p>
                        <p className="mt-1 text-2xl font-semibold">{activeCount}</p>
                    </div>
                    <div className="rounded-xl border bg-card p-4">
                        <p className="text-sm text-muted-foreground">Kamar Tersedia</p>
                        <p className="mt-1 text-2xl font-semibold">{availableRoomsCount}</p>
                    </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex gap-2">
                        {(
                            [
                                ['all', 'Semua'],
                                ['active', 'Aktif'],
                                ['inactive', 'Selesai'],
                            ] as const
                        ).map(([value, label]) => (
                            <Button
                                key={value}
                                type="button"
                                size="sm"
                                variant={filter === value ? 'default' : 'outline'}
                                onClick={() => setFilter(value)}
                            >
                                {label}
                            </Button>
                        ))}
                    </div>
                    <Input
                        placeholder="Cari penghuni atau nomor kamar..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="sm:max-w-xs"
                    />
                </div>

                <div className="overflow-x-auto rounded-xl border bg-card">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-muted/40 text-left">
                            <tr>
                                <th className="px-4 py-3 font-medium">Penghuni</th>
                                <th className="px-4 py-3 font-medium">Kamar</th>
                                <th className="px-4 py-3 font-medium">Mulai</th>
                                <th className="px-4 py-3 font-medium">Selesai</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3 text-right font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {filteredTenancies.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                                        Belum ada data sewa yang sesuai filter.
                                    </td>
                                </tr>
                            ) : (
                                filteredTenancies.map((item) => (
                                    <tr key={item.id} className="hover:bg-muted/20">
                                        <td className="px-4 py-3">
                                            <div className="font-medium">{item.user.name}</div>
                                            <div className="text-xs text-muted-foreground">{item.user.email}</div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-medium">Kamar {item.room.number}</div>
                                            <div className="text-xs text-muted-foreground">
                                                {formatRupiah(item.room.price)}/bln
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">{formatDate(item.start_date)}</td>
                                        <td className="px-4 py-3">{formatDate(item.end_date)}</td>
                                        <td className="px-4 py-3">
                                            <Badge variant={item.is_active ? 'default' : 'secondary'} className={item.is_active ? 'border-transparent bg-emerald-600 text-white hover:bg-emerald-600 dark:bg-emerald-500/90' : ''}>
                                                {item.is_active ? 'Aktif' : 'Selesai'}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1.5">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => openEdit(item)}
                                                    title="Edit sewa"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </Button>
                                                {item.is_active && (
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => {
                                                            setEndDateInput(getTodayDate());
                                                            setEnding(item);
                                                        }}
                                                        title="Akhiri masa sewa"
                                                    >
                                                        <DoorClosed className="h-3.5 w-3.5" />
                                                    </Button>
                                                )}
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    className="text-destructive hover:text-destructive"
                                                    onClick={() => setDeleting(item)}
                                                    title="Hapus data sewa"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{editing ? 'Edit Data Sewa' : 'Tambah Data Sewa'}</DialogTitle>
                        <DialogDescription>
                            {editing
                                ? 'Ubah kamar, tanggal, atau status aktif masa sewa penghuni.'
                                : 'Tetapkan penghuni ke kamar kos. Status kamar otomatis menjadi terisi saat sewa aktif.'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!editing ? (
                            <div className="space-y-1.5">
                                <Label htmlFor="user_id">Penghuni</Label>
                                <select
                                    id="user_id"
                                    value={data.user_id}
                                    onChange={(e) => setData('user_id', e.target.value)}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                                >
                                    <option value="">Pilih penghuni...</option>
                                    {tenants.map((tenant) => {
                                        const hasActive = Boolean(tenant.active_tenancy);
                                        return (
                                            <option
                                                key={tenant.id}
                                                value={tenant.id}
                                                disabled={data.is_active && hasActive}
                                            >
                                                {tenant.name} ({tenant.email}){hasActive ? ' — Sedang aktif' : ''}
                                            </option>
                                        );
                                    })}
                                </select>
                                <InputError message={errors.user_id} />
                            </div>
                        ) : (
                            <div className="rounded-md bg-muted/50 px-3 py-2 text-sm">
                                <span className="text-muted-foreground">Penghuni: </span>
                                <span className="font-medium">{editing.user.name}</span>
                            </div>
                        )}

                        <div className="space-y-1.5">
                            <Label htmlFor="room_id">Kamar</Label>
                            <select
                                id="room_id"
                                value={data.room_id}
                                onChange={(e) => setData('room_id', e.target.value)}
                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                <option value="">Pilih kamar...</option>
                                {rooms.map((room) => {
                                    const isCurrent = editing?.room_id === room.id;
                                    const occupiedByOther = Boolean(
                                        room.active_tenancy && room.active_tenancy.id !== editing?.id,
                                    );
                                    const blocked =
                                        data.is_active
                                        && !isCurrent
                                        && (room.status === 'maintenance' || occupiedByOther);
                                    return (
                                        <option key={room.id} value={room.id} disabled={blocked}>
                                            Kamar {room.number} — {formatRupiah(room.price)} (
                                            {isCurrent ? 'Saat ini' : occupiedByOther ? 'Terisi' : roomStatusLabel[room.status]})
                                        </option>
                                    );
                                })}
                            </select>
                            <InputError message={errors.room_id} />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="start_date">Tanggal Mulai</Label>
                                <Input
                                    id="start_date"
                                    type="date"
                                    value={data.start_date}
                                    onChange={(e) => setData('start_date', e.target.value)}
                                />
                                <InputError message={errors.start_date} />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="end_date">Tanggal Selesai</Label>
                                <Input
                                    id="end_date"
                                    type="date"
                                    value={data.end_date}
                                    onChange={(e) => setData('end_date', e.target.value)}
                                />
                                <InputError message={errors.end_date} />
                            </div>
                        </div>

                        <label className="flex items-center gap-2 text-sm">
                            <input
                                type="checkbox"
                                checked={data.is_active}
                                onChange={(e) => setData('is_active', e.target.checked)}
                                className="h-4 w-4 rounded border-input"
                            />
                            <span>Masa sewa aktif</span>
                        </label>
                        <InputError message={errors.is_active} />

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                                Batal
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={Boolean(ending)} onOpenChange={(open) => !open && setEnding(null)}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Akhiri Masa Sewa</DialogTitle>
                        <DialogDescription>
                            Akhiri masa sewa <strong>{ending?.user.name}</strong> di kamar{' '}
                            <strong>{ending?.room.number}</strong>? Status kamar akan otomatis kembali tersedia.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-1.5">
                        <Label htmlFor="end_date_confirm">Tanggal Selesai</Label>
                        <Input
                            id="end_date_confirm"
                            type="date"
                            value={endDateInput}
                            onChange={(e) => setEndDateInput(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setEnding(null)}>
                            Batal
                        </Button>
                        <Button type="button" onClick={handleEndTenancy}>
                            Akhiri Sewa
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Hapus Data Sewa</DialogTitle>
                        <DialogDescription>
                            Hapus data sewa <strong>{deleting?.user.name}</strong> (Kamar{' '}
                            <strong>{deleting?.room.number}</strong>)? Data yang sudah memiliki tagihan tidak
                            akan dihapus.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setDeleting(null)}>
                            Batal
                        </Button>
                        <Button type="button" variant="destructive" onClick={handleDelete}>
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}

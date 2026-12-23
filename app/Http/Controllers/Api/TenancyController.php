<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTenancyRequest;
use App\Http\Requests\UpdateTenancyRequest;
use App\Models\Room;
use App\Models\Tenancy;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TenancyController extends Controller
{
    public function index(): Response
    {
        $tenancies = Tenancy::query()
            ->with([
                'user:id,name,email,phone',
                'room:id,number,price,status',
            ])
            ->orderByDesc('is_active')
            ->orderByDesc('start_date')
            ->orderByDesc('id')
            ->get();

        $tenants = User::query()
            ->where('role', 'tenant')
            ->with('activeTenancy:id,user_id,room_id')
            ->orderBy('name')
            ->get(['id', 'name', 'email', 'phone']);

        $rooms = Room::query()
            ->with('activeTenancy:id,user_id,room_id')
            ->orderBy('number')
            ->get(['id', 'number', 'price', 'status']);

        return Inertia::render('tenancies/index', [
            'tenancies' => $tenancies,
            'tenants' => $tenants,
            'rooms' => $rooms,
        ]);
    }

    public function store(StoreTenancyRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $isActive = $request->boolean('is_active', true);

        DB::transaction(function () use ($data, $isActive): void {
            $room = Room::query()->lockForUpdate()->findOrFail($data['room_id']);

            if ($isActive) {
                if ($room->status === 'maintenance') {
                    throw ValidationException::withMessages([
                        'room_id' => 'Kamar sedang dalam maintenance dan tidak dapat disewakan.',
                    ]);
                }

                $roomOccupied = Tenancy::query()
                    ->where('room_id', $room->id)
                    ->whereRaw('is_active is true')
                    ->exists();

                if ($roomOccupied) {
                    throw ValidationException::withMessages([
                        'room_id' => 'Kamar ini masih memiliki masa sewa aktif.',
                    ]);
                }

                $tenantActive = Tenancy::query()
                    ->where('user_id', $data['user_id'])
                    ->whereRaw('is_active is true')
                    ->exists();

                if ($tenantActive) {
                    throw ValidationException::withMessages([
                        'user_id' => 'Penghuni ini sudah memiliki masa sewa aktif.',
                    ]);
                }
            }

            Tenancy::query()->create([
                'user_id' => $data['user_id'],
                'room_id' => $room->id,
                'start_date' => $data['start_date'],
                'end_date' => $data['end_date'] ?? ($isActive ? null : now()->toDateString()),
                'is_active' => $isActive,
            ]);

            if ($isActive && $room->status !== 'occupied') {
                $room->update(['status' => 'occupied']);
            }
        });

        return redirect()
            ->route('tenancies')
            ->with('success', 'Data sewa berhasil ditambahkan.');
    }

    public function update(UpdateTenancyRequest $request, Tenancy $tenancy): RedirectResponse
    {
        $data = $request->validated();

        DB::transaction(function () use ($request, $tenancy, $data): void {
            $lockedTenancy = Tenancy::query()->lockForUpdate()->findOrFail($tenancy->id);

            $oldRoomId = (int) $lockedTenancy->room_id;
            $newRoomId = array_key_exists('room_id', $data) ? (int) $data['room_id'] : $oldRoomId;
            $wasActive = (bool) $lockedTenancy->is_active;
            $willBeActive = array_key_exists('is_active', $data)
                ? $request->boolean('is_active')
                : $wasActive;

            if (array_key_exists('end_date', $data)) {
                $newEndDate = $data['end_date'];
            } elseif ($wasActive && ! $willBeActive) {
                $newEndDate = now()->toDateString();
            } elseif (! $wasActive && $willBeActive) {
                $newEndDate = null;
            } else {
                $newEndDate = $lockedTenancy->end_date?->toDateString();
            }

            $roomIds = array_values(array_unique([$oldRoomId, $newRoomId]));
            sort($roomIds);
            $rooms = Room::query()->lockForUpdate()->whereIn('id', $roomIds)->get()->keyBy('id');
            $oldRoom = $rooms->get($oldRoomId);
            $newRoom = $rooms->get($newRoomId);

            if (! $newRoom) {
                throw ValidationException::withMessages([
                    'room_id' => 'Kamar tujuan tidak ditemukan.',
                ]);
            }

            if ($willBeActive) {
                if ($newRoom->status === 'maintenance' && (! $wasActive || $newRoomId !== $oldRoomId)) {
                    throw ValidationException::withMessages([
                        'room_id' => 'Kamar tujuan sedang dalam maintenance.',
                    ]);
                }

                if (! $wasActive || $newRoomId !== $oldRoomId) {
                    $roomOccupied = Tenancy::query()
                        ->where('room_id', $newRoomId)
                        ->whereRaw('is_active is true')
                        ->whereKeyNot($lockedTenancy->id)
                        ->exists();

                    if ($roomOccupied) {
                        throw ValidationException::withMessages([
                            'room_id' => 'Kamar tujuan sudah ditempati penghuni aktif lain.',
                        ]);
                    }
                }

                if (! $wasActive) {
                    $tenantActive = Tenancy::query()
                        ->where('user_id', $lockedTenancy->user_id)
                        ->whereRaw('is_active is true')
                        ->whereKeyNot($lockedTenancy->id)
                        ->exists();

                    if ($tenantActive) {
                        throw ValidationException::withMessages([
                            'is_active' => 'Penghuni ini sudah memiliki masa sewa aktif lain.',
                        ]);
                    }
                }
            }

            $lockedTenancy->update([
                'room_id' => $newRoomId,
                'start_date' => $data['start_date'] ?? $lockedTenancy->start_date?->toDateString(),
                'end_date' => $newEndDate,
                'is_active' => $willBeActive,
            ]);

            if ($willBeActive) {
                if ($newRoom->status !== 'occupied') {
                    $newRoom->update(['status' => 'occupied']);
                }

                if ($oldRoomId !== $newRoomId && $oldRoom) {
                    $this->syncRoomAvailability($oldRoom, $lockedTenancy->id);
                }
            } else {
                if ($oldRoom) {
                    $this->syncRoomAvailability($oldRoom, $lockedTenancy->id);
                }

                if ($newRoomId !== $oldRoomId) {
                    $this->syncRoomAvailability($newRoom, $lockedTenancy->id);
                }
            }
        });

        return redirect()
            ->route('tenancies')
            ->with('success', 'Data sewa berhasil diperbarui.');
    }

    public function destroy(Tenancy $tenancy): RedirectResponse
    {
        if ($tenancy->invoices()->exists()) {
            return redirect()
                ->route('tenancies')
                ->with('error', 'Data sewa yang sudah memiliki tagihan tidak dapat dihapus. Akhiri masa sewa sebagai gantinya.');
        }

        DB::transaction(function () use ($tenancy): void {
            $lockedTenancy = Tenancy::query()->lockForUpdate()->findOrFail($tenancy->id);
            $room = Room::query()->lockForUpdate()->find($lockedTenancy->room_id);
            $wasActive = (bool) $lockedTenancy->is_active;

            $lockedTenancy->delete();

            if ($wasActive && $room) {
                $this->syncRoomAvailability($room);
            }
        });

        return redirect()
            ->route('tenancies')
            ->with('success', 'Data sewa berhasil dihapus.');
    }

    private function syncRoomAvailability(Room $room, ?int $excludeTenancyId = null): void
    {
        $hasOtherActive = Tenancy::query()
            ->where('room_id', $room->id)
            ->whereRaw('is_active is true')
            ->when($excludeTenancyId !== null, fn ($q) => $q->whereKeyNot($excludeTenancyId))
            ->exists();

        if (! $hasOtherActive && $room->status !== 'maintenance') {
            $room->update(['status' => 'available']);
        }
    }
}

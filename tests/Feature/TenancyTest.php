<?php

use App\Models\Invoice;
use App\Models\Room;
use App\Models\Tenancy;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('redirects guests from tenancies page', function (): void {
    $this->get(route('tenancies'))->assertRedirect(route('login'));
});

it('forbids tenants from accessing tenancies page', function (): void {
    $tenant = User::factory()->tenant()->create();

    $this->actingAs($tenant)
        ->get(route('tenancies'))
        ->assertForbidden();
});

it('allows owner to view tenancies index with required props', function (): void {
    $owner = User::factory()->owner()->create();
    Tenancy::factory()->create();

    $this->actingAs($owner)
        ->get(route('tenancies'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('tenancies/index')
            ->has('tenancies', 1)
            ->has('tenants', 1)
            ->has('rooms', 1)
        );
});

it('creates an active tenancy and marks the room as occupied', function (): void {
    $owner = User::factory()->owner()->create();
    $tenant = User::factory()->tenant()->create();
    $room = Room::factory()->create(['status' => 'available']);

    $this->actingAs($owner)
        ->post(route('tenancies.store'), [
            'user_id' => $tenant->id,
            'room_id' => $room->id,
            'start_date' => '2026-12-01',
            'is_active' => true,
        ])
        ->assertRedirect(route('tenancies'));

    expect(Tenancy::query()->where('user_id', $tenant->id)->where('room_id', $room->id)->exists())->toBeTrue();
    expect($room->fresh()->status)->toBe('occupied');
});

it('blocks active tenancy on maintenance or occupied rooms and for already active tenants', function (): void {
    $owner = User::factory()->owner()->create();
    $tenant = User::factory()->tenant()->create();
    $maintenanceRoom = Room::factory()->create(['status' => 'maintenance']);
    $occupiedRoom = Room::factory()->create(['status' => 'occupied']);
    $availableRoom = Room::factory()->create(['status' => 'available']);

    $existingTenant = User::factory()->tenant()->create();
    Tenancy::factory()->create(['user_id' => $existingTenant->id, 'room_id' => $occupiedRoom->id, 'is_active' => true]);

    $this->actingAs($owner)
        ->post(route('tenancies.store'), [
            'user_id' => $tenant->id,
            'room_id' => $maintenanceRoom->id,
            'start_date' => '2026-12-01',
            'is_active' => true,
        ])
        ->assertSessionHasErrors('room_id');

    $this->actingAs($owner)
        ->post(route('tenancies.store'), [
            'user_id' => $tenant->id,
            'room_id' => $occupiedRoom->id,
            'start_date' => '2026-12-01',
            'is_active' => true,
        ])
        ->assertSessionHasErrors('room_id');

    $this->actingAs($owner)
        ->post(route('tenancies.store'), [
            'user_id' => $existingTenant->id,
            'room_id' => $availableRoom->id,
            'start_date' => '2026-12-01',
            'is_active' => true,
        ])
        ->assertSessionHasErrors('user_id');
});

it('updates room assignment and synchronizes both rooms', function (): void {
    $owner = User::factory()->owner()->create();
    $oldRoom = Room::factory()->create(['status' => 'occupied']);
    $newRoom = Room::factory()->create(['status' => 'available']);
    $tenancy = Tenancy::factory()->create(['room_id' => $oldRoom->id, 'is_active' => true]);

    $this->actingAs($owner)
        ->patch(route('tenancies.update', $tenancy), [
            'room_id' => $newRoom->id,
        ])
        ->assertRedirect(route('tenancies'));

    expect($tenancy->fresh()->room_id)->toBe($newRoom->id);
    expect($oldRoom->fresh()->status)->toBe('available');
    expect($newRoom->fresh()->status)->toBe('occupied');
});

it('ends an active tenancy and releases the room', function (): void {
    $owner = User::factory()->owner()->create();
    $room = Room::factory()->create(['status' => 'occupied']);
    $tenancy = Tenancy::factory()->create(['room_id' => $room->id, 'is_active' => true]);

    $this->actingAs($owner)
        ->patch(route('tenancies.update', $tenancy), [
            'is_active' => false,
            'end_date' => '2026-12-23',
        ])
        ->assertRedirect(route('tenancies'));

    $fresh = $tenancy->fresh();
    expect($fresh->is_active)->toBeFalse();
    expect($fresh->end_date?->toDateString())->toBe('2026-12-23');
    expect($room->fresh()->status)->toBe('available');
});

it('deletes tenancy without invoices and frees the room', function (): void {
    $owner = User::factory()->owner()->create();
    $room = Room::factory()->create(['status' => 'occupied']);
    $tenancy = Tenancy::factory()->create(['room_id' => $room->id, 'is_active' => true]);

    $this->actingAs($owner)
        ->delete(route('tenancies.destroy', $tenancy))
        ->assertRedirect(route('tenancies'));

    expect(Tenancy::query()->find($tenancy->id))->toBeNull();
    expect($room->fresh()->status)->toBe('available');
});

it('prevents deleting a tenancy that already has invoices', function (): void {
    $owner = User::factory()->owner()->create();
    $room = Room::factory()->create(['status' => 'occupied']);
    $tenancy = Tenancy::factory()->create(['room_id' => $room->id, 'is_active' => true]);
    Invoice::factory()->create(['tenancy_id' => $tenancy->id]);

    $this->actingAs($owner)
        ->delete(route('tenancies.destroy', $tenancy))
        ->assertRedirect(route('tenancies'))
        ->assertSessionHas('error');

    expect(Tenancy::query()->find($tenancy->id))->not->toBeNull();
    expect($room->fresh()->status)->toBe('occupied');
});

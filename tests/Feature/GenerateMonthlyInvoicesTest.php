<?php

use App\Models\Invoice;
use App\Models\Room;
use App\Models\Tenancy;
use App\Models\User;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

it('generates monthly invoices and room items for active tenancies only', function () {
    $this->travelTo(now()->setDate(2026, 12, 1)->startOfDay());

    $room = Room::factory()->create([
        'number' => 'A-101',
        'price' => 1500000,
        'status' => 'occupied',
    ]);

    $activeTenancy = Tenancy::factory()->create([
        'room_id' => $room->id,
        'is_active' => true,
    ]);

    $inactiveTenancy = Tenancy::factory()->inactive()->create();

    $this->artisan('invoices:generate')
        ->expectsOutput('Berhasil membuat 1 tagihan baru untuk periode 2026-12.')
        ->assertSuccessful();

    expect(Invoice::count())->toBe(1);

    $invoice = Invoice::with('items')->firstOrFail();

    expect($invoice->tenancy_id)->toBe($activeTenancy->id)
        ->and($invoice->period)->toBe('2026-12')
        ->and($invoice->amount)->toBe(1500000)
        ->and($invoice->due_date->toDateString())->toBe('2026-12-11')
        ->and($invoice->status)->toBe('unpaid')
        ->and($invoice->items)->toHaveCount(1)
        ->and($invoice->items->first()->facility_id)->toBeNull()
        ->and($invoice->items->first()->description)->toBe('Sewa Kamar A-101')
        ->and($invoice->items->first()->amount)->toBe(1500000);

    expect(Invoice::where('tenancy_id', $inactiveTenancy->id)->exists())->toBeFalse();
});

it('does not create duplicate invoices when run multiple times in the same period', function () {
    $this->travelTo(now()->setDate(2026, 12, 1)->startOfDay());

    $room = Room::factory()->create([
        'number' => 'B-202',
        'price' => 2000000,
        'status' => 'occupied',
    ]);

    $tenancy = Tenancy::factory()->create([
        'room_id' => $room->id,
        'is_active' => true,
    ]);

    $this->artisan('invoices:generate')
        ->expectsOutput('Berhasil membuat 1 tagihan baru untuk periode 2026-12.')
        ->assertSuccessful();

    $this->artisan('invoices:generate')
        ->expectsOutput('Berhasil membuat 0 tagihan baru untuk periode 2026-12.')
        ->assertSuccessful();

    expect(Invoice::where('tenancy_id', $tenancy->id)->where('period', '2026-12')->count())->toBe(1);
    expect(Invoice::firstOrFail()->items()->count())->toBe(1);
});

it('creates a new invoice when moving to the next monthly period', function () {
    $room = Room::factory()->create([
        'number' => 'C-303',
        'price' => 1750000,
        'status' => 'occupied',
    ]);

    $tenancy = Tenancy::factory()->create([
        'room_id' => $room->id,
        'is_active' => true,
    ]);

    $this->travelTo(now()->setDate(2026, 12, 1)->startOfDay());
    $this->artisan('invoices:generate')->assertSuccessful();

    $this->travelTo(now()->setDate(2027, 1, 1)->startOfDay());
    $this->artisan('invoices:generate')
        ->expectsOutput('Berhasil membuat 1 tagihan baru untuk periode 2027-01.')
        ->assertSuccessful();

    expect(Invoice::where('tenancy_id', $tenancy->id)->orderBy('period')->pluck('period')->all())
        ->toBe(['2026-12', '2027-01']);
});

it('enforces a unique tenancy and period constraint at the database level', function () {
    $tenancy = Tenancy::factory()->create();

    Invoice::factory()->create([
        'tenancy_id' => $tenancy->id,
        'period' => '2026-12',
    ]);

    expect(fn () => Invoice::factory()->create([
        'tenancy_id' => $tenancy->id,
        'period' => '2026-12',
    ]))->toThrow(QueryException::class);

    expect(Invoice::where('tenancy_id', $tenancy->id)->where('period', '2026-12')->count())->toBe(1);
});

it('registers invoices:generate monthly without overlapping in the scheduler', function () {
    $this->artisan('schedule:list')->assertSuccessful();

    $event = collect(app(Schedule::class)->events())
        ->first(fn ($item) => str_contains($item->command ?? '', 'invoices:generate'));

    expect($event)->not->toBeNull()
        ->and($event->expression)->toBe('0 0 1 * *')
        ->and($event->withoutOverlapping)->toBeTrue();
});

it('restricts invoice generation and mutations to owner and scopes tenant index', function () {
    $this->travelTo(now()->setDate(2026, 12, 1)->startOfDay());

    $owner = User::factory()->owner()->create();
    $tenant = User::factory()->tenant()->create();
    $otherTenant = User::factory()->tenant()->create();

    $ownRoom = Room::factory()->create(['price' => 1200000, 'status' => 'occupied']);
    $otherRoom = Room::factory()->create(['price' => 1800000, 'status' => 'occupied']);

    $ownTenancy = Tenancy::factory()->create(['user_id' => $tenant->id, 'room_id' => $ownRoom->id, 'is_active' => true]);
    $otherTenancy = Tenancy::factory()->create(['user_id' => $otherTenant->id, 'room_id' => $otherRoom->id, 'is_active' => true]);

    $this->actingAs($tenant)
        ->post(route('invoices.generate'))
        ->assertForbidden();

    $this->actingAs($tenant)
        ->post(route('invoices.store'), [
            'tenancy_id' => $ownTenancy->id,
            'period' => '2026-12',
            'due_date' => '2026-12-11',
            'base_amount' => 1200000,
        ])
        ->assertForbidden();

    $this->actingAs($owner)
        ->post(route('invoices.generate'))
        ->assertRedirect(route('invoices.index'));

    $ownInvoice = Invoice::where('tenancy_id', $ownTenancy->id)->firstOrFail();
    expect(Invoice::where('tenancy_id', $otherTenancy->id)->exists())->toBeTrue();

    $this->actingAs($tenant)
        ->get(route('invoices.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('invoices/index')
            ->has('invoices.data', 1)
            ->where('invoices.data.0.id', $ownInvoice->id)
        );
});

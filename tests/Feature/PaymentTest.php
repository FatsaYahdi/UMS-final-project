<?php

use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Tenancy;
use App\Models\User;
use App\Notifications\PaymentVerifiedNotification;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

it('redirects guests from payments page', function (): void {
    $this->get(route('payments.index'))->assertRedirect(route('login'));
});

it('allows owner to view all payments and payable invoices', function (): void {
    $owner = User::factory()->owner()->create();
    $tenancyA = Tenancy::factory()->create();
    $tenancyB = Tenancy::factory()->create();

    Invoice::factory()->create(['tenancy_id' => $tenancyA->id, 'period' => '2026-11', 'status' => 'unpaid']);
    Invoice::factory()->create(['tenancy_id' => $tenancyB->id, 'period' => '2026-12', 'status' => 'unpaid']);
    $pendingInvoice = Invoice::factory()->create(['tenancy_id' => $tenancyA->id, 'period' => '2026-12', 'status' => 'pending_verification']);
    Payment::factory()->create(['invoice_id' => $pendingInvoice->id, 'status' => 'pending']);

    $this->actingAs($owner)
        ->get(route('payments.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('payments/index')
            ->has('payments', 1)
            ->has('invoices', 2)
        );
});

it('scopes tenant payments and payable invoices to their own tenancy', function (): void {
    $tenant = User::factory()->tenant()->create();
    $otherTenant = User::factory()->tenant()->create();

    $ownTenancy = Tenancy::factory()->create(['user_id' => $tenant->id]);
    $otherTenancy = Tenancy::factory()->create(['user_id' => $otherTenant->id]);

    Invoice::factory()->create(['tenancy_id' => $ownTenancy->id, 'period' => '2026-11', 'status' => 'unpaid']);
    $ownPendingInvoice = Invoice::factory()->create(['tenancy_id' => $ownTenancy->id, 'period' => '2026-12', 'status' => 'pending_verification']);
    Payment::factory()->create(['invoice_id' => $ownPendingInvoice->id, 'status' => 'pending']);

    Invoice::factory()->create(['tenancy_id' => $otherTenancy->id, 'period' => '2026-11', 'status' => 'unpaid']);
    $otherPendingInvoice = Invoice::factory()->create(['tenancy_id' => $otherTenancy->id, 'period' => '2026-12', 'status' => 'pending_verification']);
    Payment::factory()->create(['invoice_id' => $otherPendingInvoice->id, 'status' => 'pending']);

    $this->actingAs($tenant)
        ->get(route('payments.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('payments/index')
            ->has('payments', 1)
            ->has('invoices', 1)
        );
});

it('allows tenant to upload payment proof and marks invoice pending verification', function (): void {
    Storage::fake('public');

    $tenant = User::factory()->tenant()->create();
    $tenancy = Tenancy::factory()->create(['user_id' => $tenant->id]);
    $invoice = Invoice::factory()->create(['tenancy_id' => $tenancy->id, 'status' => 'unpaid']);

    $this->actingAs($tenant)
        ->from(route('payments.index'))
        ->post(route('payments.store'), [
            'invoice_id' => $invoice->id,
            'proof' => UploadedFile::fake()->image('bukti.jpg'),
            'paid_at' => '2026-12-23',
        ])
        ->assertRedirect(route('payments.index'))
        ->assertSessionHas('success');

    $payment = Payment::query()->where('invoice_id', $invoice->id)->first();
    expect($payment)->not->toBeNull();
    expect($payment->status)->toBe('pending');
    expect($invoice->fresh()->status)->toBe('pending_verification');
    Storage::disk('public')->assertExists($payment->proof_path);
});

it('forbids tenant from paying another tenants invoice', function (): void {
    Storage::fake('public');

    $tenant = User::factory()->tenant()->create();
    $otherTenant = User::factory()->tenant()->create();
    $otherTenancy = Tenancy::factory()->create(['user_id' => $otherTenant->id]);
    $invoice = Invoice::factory()->create(['tenancy_id' => $otherTenancy->id, 'status' => 'unpaid']);

    $this->actingAs($tenant)
        ->post(route('payments.store'), [
            'invoice_id' => $invoice->id,
            'proof' => UploadedFile::fake()->image('bukti.jpg'),
        ])
        ->assertForbidden();

    expect(Payment::query()->count())->toBe(0);
    expect(Storage::disk('public')->allFiles('payment-proofs'))->toBe([]);
});

it('blocks payment submission when invoice is paid or pending verification', function (): void {
    Storage::fake('public');

    $tenant = User::factory()->tenant()->create();
    $tenancy = Tenancy::factory()->create(['user_id' => $tenant->id]);
    $paidInvoice = Invoice::factory()->create(['tenancy_id' => $tenancy->id, 'period' => '2026-11', 'status' => 'paid']);
    $pendingInvoice = Invoice::factory()->create(['tenancy_id' => $tenancy->id, 'period' => '2026-12', 'status' => 'pending_verification']);

    $this->actingAs($tenant)
        ->from(route('payments.index'))
        ->post(route('payments.store'), [
            'invoice_id' => $paidInvoice->id,
            'proof' => UploadedFile::fake()->image('paid.jpg'),
        ])
        ->assertRedirect(route('payments.index'))
        ->assertSessionHas('error');

    $this->actingAs($tenant)
        ->from(route('payments.index'))
        ->post(route('payments.store'), [
            'invoice_id' => $pendingInvoice->id,
            'proof' => UploadedFile::fake()->image('pending.jpg'),
        ])
        ->assertRedirect(route('payments.index'))
        ->assertSessionHas('error');

    expect(Payment::query()->count())->toBe(0);
    expect(Storage::disk('public')->allFiles('payment-proofs'))->toBe([]);
});

it('allows tenant to replace proof on own pending payment and deletes old file', function (): void {
    Storage::fake('public');

    $tenant = User::factory()->tenant()->create();
    $tenancy = Tenancy::factory()->create(['user_id' => $tenant->id]);
    $invoice = Invoice::factory()->create(['tenancy_id' => $tenancy->id, 'status' => 'pending_verification']);
    $oldPath = UploadedFile::fake()->image('lama.jpg')->store('payment-proofs', 'public');
    $payment = Payment::factory()->create([
        'invoice_id' => $invoice->id,
        'proof_path' => $oldPath,
        'status' => 'pending',
    ]);

    $this->actingAs($tenant)
        ->from(route('payments.index'))
        ->patch(route('payments.update', $payment), [
            'proof' => UploadedFile::fake()->image('baru.png'),
        ])
        ->assertRedirect(route('payments.index'))
        ->assertSessionHas('success');

    $newPath = $payment->fresh()->proof_path;
    expect($newPath)->not->toBe($oldPath);
    Storage::disk('public')->assertMissing($oldPath);
    Storage::disk('public')->assertExists($newPath);
});

it('forbids tenant from updating or deleting another tenants payment or processed payment', function (): void {
    Storage::fake('public');

    $tenant = User::factory()->tenant()->create();
    $otherTenant = User::factory()->tenant()->create();

    $ownTenancy = Tenancy::factory()->create(['user_id' => $tenant->id]);
    $otherTenancy = Tenancy::factory()->create(['user_id' => $otherTenant->id]);

    $otherInvoice = Invoice::factory()->create(['tenancy_id' => $otherTenancy->id, 'status' => 'pending_verification']);
    $otherPayment = Payment::factory()->create(['invoice_id' => $otherInvoice->id, 'status' => 'pending']);

    $approvedInvoice = Invoice::factory()->create(['tenancy_id' => $ownTenancy->id, 'status' => 'paid']);
    $approvedPayment = Payment::factory()->create(['invoice_id' => $approvedInvoice->id, 'status' => 'approved']);

    $this->actingAs($tenant)
        ->patch(route('payments.update', $otherPayment), ['paid_at' => '2026-12-20'])
        ->assertForbidden();

    $this->actingAs($tenant)
        ->delete(route('payments.destroy', $otherPayment))
        ->assertForbidden();

    $this->actingAs($tenant)
        ->patch(route('payments.update', $approvedPayment), ['paid_at' => '2026-12-20'])
        ->assertForbidden();

    $this->actingAs($tenant)
        ->delete(route('payments.destroy', $approvedPayment))
        ->assertForbidden();
});

it('deletes pending payment, removes proof file, and reverts invoice to unpaid', function (): void {
    Storage::fake('public');

    $tenant = User::factory()->tenant()->create();
    $tenancy = Tenancy::factory()->create(['user_id' => $tenant->id]);
    $invoice = Invoice::factory()->create(['tenancy_id' => $tenancy->id, 'status' => 'pending_verification']);
    $path = UploadedFile::fake()->image('hapus.jpg')->store('payment-proofs', 'public');
    $payment = Payment::factory()->create([
        'invoice_id' => $invoice->id,
        'proof_path' => $path,
        'status' => 'pending',
    ]);

    $this->actingAs($tenant)
        ->from(route('payments.index'))
        ->delete(route('payments.destroy', $payment))
        ->assertRedirect(route('payments.index'))
        ->assertSessionHas('success');

    expect(Payment::query()->find($payment->id))->toBeNull();
    expect($invoice->fresh()->status)->toBe('unpaid');
    Storage::disk('public')->assertMissing($path);
});

it('forbids tenant from verifying a payment', function (): void {
    $tenant = User::factory()->tenant()->create();
    $tenancy = Tenancy::factory()->create(['user_id' => $tenant->id]);
    $invoice = Invoice::factory()->create(['tenancy_id' => $tenancy->id, 'status' => 'pending_verification']);
    $payment = Payment::factory()->create(['invoice_id' => $invoice->id, 'status' => 'pending']);

    $this->actingAs($tenant)
        ->patch(route('payments.verify', $payment), ['status' => 'approved'])
        ->assertForbidden();
});

it('allows owner to approve payment, marks invoice paid, and notifies tenant', function (): void {
    Notification::fake();

    $owner = User::factory()->owner()->create();
    $tenant = User::factory()->tenant()->create();
    $tenancy = Tenancy::factory()->create(['user_id' => $tenant->id]);
    $invoice = Invoice::factory()->create([
        'tenancy_id' => $tenancy->id,
        'period' => '2026-12',
        'amount' => 1500000,
        'status' => 'pending_verification',
    ]);
    $payment = Payment::factory()->create(['invoice_id' => $invoice->id, 'status' => 'pending']);

    $this->actingAs($owner)
        ->from(route('payments.index'))
        ->patch(route('payments.verify', $payment), ['status' => 'approved'])
        ->assertRedirect(route('payments.index'))
        ->assertSessionHas('success');

    $fresh = $payment->fresh();
    expect($fresh->status)->toBe('approved');
    expect($fresh->rejection_reason)->toBeNull();
    expect($fresh->verified_at)->not->toBeNull();
    expect($invoice->fresh()->status)->toBe('paid');

    Notification::assertSentTo(
        $tenant,
        PaymentVerifiedNotification::class,
        function (PaymentVerifiedNotification $notification) use ($tenant, $payment): bool {
            $payload = $notification->toArray($tenant);

            return $payload['status'] === 'approved'
                && $payload['title'] === 'Pembayaran Disetujui'
                && $payload['payment_id'] === $payment->id
                && str_contains($payload['message'], 'Rp 1.500.000');
        }
    );
});

it('requires rejection reason and notifies tenant when owner rejects payment', function (): void {
    Notification::fake();

    $owner = User::factory()->owner()->create();
    $tenant = User::factory()->tenant()->create();
    $tenancy = Tenancy::factory()->create(['user_id' => $tenant->id]);
    $invoice = Invoice::factory()->create([
        'tenancy_id' => $tenancy->id,
        'period' => '2026-12',
        'amount' => 1500000,
        'status' => 'pending_verification',
    ]);
    $payment = Payment::factory()->create(['invoice_id' => $invoice->id, 'status' => 'pending']);

    $this->actingAs($owner)
        ->from(route('payments.index'))
        ->patch(route('payments.verify', $payment), ['status' => 'rejected'])
        ->assertSessionHasErrors('rejection_reason');

    $this->actingAs($owner)
        ->from(route('payments.index'))
        ->patch(route('payments.verify', $payment), [
            'status' => 'rejected',
            'rejection_reason' => 'Foto bukti buram',
        ])
        ->assertRedirect(route('payments.index'))
        ->assertSessionHas('success');

    $fresh = $payment->fresh();
    expect($fresh->status)->toBe('rejected');
    expect($fresh->rejection_reason)->toBe('Foto bukti buram');
    expect($fresh->verified_at)->not->toBeNull();
    expect($invoice->fresh()->status)->toBe('unpaid');

    Notification::assertSentTo(
        $tenant,
        PaymentVerifiedNotification::class,
        function (PaymentVerifiedNotification $notification) use ($tenant): bool {
            $payload = $notification->toArray($tenant);

            return $payload['status'] === 'rejected'
                && $payload['title'] === 'Pembayaran Ditolak'
                && str_contains($payload['message'], 'Foto bukti buram');
        }
    );
});

it('prevents verifying an already processed payment', function (): void {
    Notification::fake();

    $owner = User::factory()->owner()->create();
    $invoice = Invoice::factory()->create(['status' => 'paid']);
    $payment = Payment::factory()->create(['invoice_id' => $invoice->id, 'status' => 'approved']);

    $this->actingAs($owner)
        ->from(route('payments.index'))
        ->patch(route('payments.verify', $payment), [
            'status' => 'rejected',
            'rejection_reason' => 'Terlambat',
        ])
        ->assertRedirect(route('payments.index'))
        ->assertSessionHas('error');

    expect($payment->fresh()->status)->toBe('approved');
    Notification::assertNothingSent();
});

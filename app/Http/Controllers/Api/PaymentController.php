<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePaymentRequest;
use App\Http\Requests\UpdatePaymentRequest;
use App\Http\Requests\VerifyPaymentRequest;
use App\Models\Invoice;
use App\Models\Payment;
use App\Notifications\PaymentVerifiedNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Payment::class);

        $user = $request->user();
        $isOwner = $user->role === 'owner';

        $payments = Payment::with(['invoice.tenancy.user', 'invoice.tenancy.room'])
            ->when(! $isOwner, function ($query) use ($user) {
                $query->whereHas('invoice.tenancy', fn ($q) => $q->where('user_id', $user->id));
            })
            ->latest()
            ->get();

        $invoices = Invoice::with(['tenancy.user', 'tenancy.room'])
            ->where('status', '!=', 'paid')
            ->when(! $isOwner, function ($query) use ($user) {
                $query->whereHas('tenancy', fn ($q) => $q->where('user_id', $user->id));
            })
            ->latest()
            ->get();

        return Inertia::render('payments/index', [
            'payments' => $payments,
            'invoices' => $invoices,
        ]);
    }

    public function store(StorePaymentRequest $request): RedirectResponse
    {
        Gate::authorize('create', Payment::class);

        $invoice = Invoice::with('tenancy')->findOrFail($request->integer('invoice_id'));

        if ($request->user()->role !== 'owner' && $invoice->tenancy?->user_id !== $request->user()->id) {
            abort(403, 'Anda tidak berhak membayar invoice ini.');
        }

        if ($invoice->status === 'paid') {
            return back()->with('error', 'Invoice ini sudah lunas.');
        }

        $proofUrl = $request->input('proof_url');

        if ($request->hasFile('proof')) {
            $path = $request->file('proof')->store('payment-proofs', 'public');
            $proofUrl = Storage::url($path);
        }

        Payment::create([
            'invoice_id' => $invoice->id,
            'amount' => $request->integer('amount'),
            'paid_at' => $request->input('paid_at'),
            'method' => $request->input('method'),
            'proof_url' => $proofUrl,
            'status' => 'pending',
        ]);

        return back()->with('success', 'Pembayaran berhasil dikirim dan menunggu verifikasi.');
    }

    public function update(UpdatePaymentRequest $request, Payment $payment): RedirectResponse
    {
        $data = $request->safe()->only(['amount', 'paid_at', 'method', 'proof_url']);

        if ($request->hasFile('proof')) {
            $path = $request->file('proof')->store('payment-proofs', 'public');
            $data['proof_url'] = Storage::url($path);
        }

        $payment->update($data);

        return back()->with('success', 'Data pembayaran berhasil diperbarui.');
    }

    public function destroy(Payment $payment): RedirectResponse
    {
        Gate::authorize('delete', $payment);

        $payment->delete();

        return back()->with('success', 'Pembayaran berhasil dihapus.');
    }

    public function verify(VerifyPaymentRequest $request, Payment $payment): RedirectResponse
    {
        if ($payment->status !== 'pending') {
            return back()->with('error', 'Pembayaran ini sudah diproses sebelumnya.');
        }

        $updatedPayment = DB::transaction(function () use ($request, $payment) {
            $status = $request->string('status')->toString();

            $payment->update([
                'status' => $status,
            ]);

            if ($status === 'verified') {
                $invoice = $payment->invoice()->lockForUpdate()->first();

                if ($invoice) {
                    $totalVerified = (int) $invoice->payments()
                        ->where('status', 'verified')
                        ->sum('amount');

                    if ($totalVerified >= (int) $invoice->amount) {
                        $invoice->update([
                            'status' => 'paid',
                        ]);
                    }
                }
            }

            return $payment->fresh(['invoice.tenancy.user']);
        });

        if ($updatedPayment->status === 'verified' && $updatedPayment->invoice?->tenancy?->user) {
            $updatedPayment->invoice->tenancy->user->notify(
                new PaymentVerifiedNotification($updatedPayment)
            );
        }

        return back()->with('success', 'Status pembayaran berhasil diperbarui.');
    }
}
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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
            ->whereNotIn('status', ['paid', 'pending_verification'])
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

    public function store(Request $request): RedirectResponse
    {
        Gate::authorize('create', Payment::class);

        $validated = $request->validate([
            'invoice_id' => 'required|exists:invoices,id',
            'proof' => 'required|image|mimes:jpg,jpeg,png,webp|max:2048',
            'paid_at' => 'nullable|date',
        ]);

        $invoice = Invoice::with('tenancy')->findOrFail($validated['invoice_id']);

        if ($request->user()->role !== 'owner' && $invoice->tenancy?->user_id !== $request->user()->id) {
            abort(403, 'Anda tidak berhak membayar invoice ini.');
        }

        if ($invoice->status === 'paid') {
            return back()->with('error', 'Invoice ini sudah lunas.');
        }

        if ($invoice->status === 'pending_verification') {
            return back()->with('error', 'Invoice ini masih memiliki bukti pembayaran yang menunggu verifikasi.');
        }

        $path = $request->file('proof')->store('payment-proofs', 'public');

        try {
            $errorMessage = DB::transaction(function () use ($invoice, $path, $validated) {
                $lockedInvoice = Invoice::whereKey($invoice->id)->lockForUpdate()->firstOrFail();

                if ($lockedInvoice->status === 'paid') {
                    return 'Invoice ini sudah lunas.';
                }

                if ($lockedInvoice->status === 'pending_verification') {
                    return 'Invoice ini masih memiliki bukti pembayaran yang menunggu verifikasi.';
                }

                Payment::create([
                    'invoice_id' => $lockedInvoice->id,
                    'proof_path' => $path,
                    'status' => 'pending',
                    'paid_at' => $validated['paid_at'] ?? now(),
                ]);

                $lockedInvoice->update([
                    'status' => 'pending_verification',
                ]);

                return null;
            });
        } catch (\Throwable $e) {
            Storage::disk('public')->delete($path);
            throw $e;
        }

        if ($errorMessage !== null) {
            Storage::disk('public')->delete($path);

            return back()->with('error', $errorMessage);
        }

        return back()->with('success', 'Bukti pembayaran berhasil dikirim dan menunggu verifikasi.');
    }

    public function update(Request $request, Payment $payment): RedirectResponse
    {
        Gate::authorize('update', $payment);

        $validated = $request->validate([
            'proof' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'paid_at' => 'nullable|date',
        ]);

        $data = [];

        if (array_key_exists('paid_at', $validated) && $validated['paid_at'] !== null) {
            $data['paid_at'] = $validated['paid_at'];
        }

        $newPath = null;
        $oldPath = $payment->proof_path;

        if ($request->hasFile('proof')) {
            $newPath = $request->file('proof')->store('payment-proofs', 'public');
            $data['proof_path'] = $newPath;
        }

        if (empty($data)) {
            return back()->with('success', 'Tidak ada perubahan data pembayaran.');
        }

        try {
            $payment->update($data);
        } catch (\Throwable $e) {
            if ($newPath) {
                Storage::disk('public')->delete($newPath);
            }
            throw $e;
        }

        if ($newPath && $oldPath) {
            Storage::disk('public')->delete($oldPath);
        }

        return back()->with('success', 'Data pembayaran berhasil diperbarui.');
    }

    public function destroy(Payment $payment): RedirectResponse
    {
        Gate::authorize('delete', $payment);

        $proofPath = DB::transaction(function () use ($payment) {
            $lockedPayment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();
            $path = $lockedPayment->proof_path;
            $invoiceId = $lockedPayment->invoice_id;
            $wasPending = $lockedPayment->status === 'pending';

            $lockedPayment->delete();

            if ($wasPending && $invoiceId) {
                $invoice = Invoice::whereKey($invoiceId)->lockForUpdate()->first();

                if ($invoice && $invoice->status === 'pending_verification') {
                    $hasOtherPending = Payment::where('invoice_id', $invoice->id)
                        ->where('status', 'pending')
                        ->exists();

                    if (! $hasOtherPending) {
                        $invoice->update(['status' => 'unpaid']);
                    }
                }
            }

            return $path;
        });

        if ($proofPath) {
            Storage::disk('public')->delete($proofPath);
        }

        return back()->with('success', 'Pembayaran berhasil dihapus.');
    }

    public function verify(Request $request, Payment $payment): RedirectResponse
    {
        Gate::authorize('verify', $payment);

        $validated = $request->validate([
            'status' => 'required|in:approved,rejected',
            'rejection_reason' => 'required_if:status,rejected|nullable|string|max:500',
        ]);

        $result = DB::transaction(function () use ($validated, $payment) {
            $lockedPayment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($lockedPayment->status !== 'pending') {
                return ['error' => 'Pembayaran ini sudah diproses sebelumnya.'];
            }

            $invoice = Invoice::whereKey($lockedPayment->invoice_id)->lockForUpdate()->first();
            $status = $validated['status'];

            if ($status === 'approved' && $invoice && $invoice->status === 'paid') {
                return ['error' => 'Invoice untuk pembayaran ini sudah lunas.'];
            }

            $lockedPayment->update([
                'status' => $status,
                'rejection_reason' => $status === 'rejected' ? ($validated['rejection_reason'] ?? null) : null,
                'verified_at' => now(),
            ]);

            if ($invoice && $invoice->status !== 'paid') {
                if ($status === 'approved') {
                    $invoice->update(['status' => 'paid']);
                } else {
                    $hasOtherPending = Payment::where('invoice_id', $invoice->id)
                        ->where('status', 'pending')
                        ->exists();

                    if (! $hasOtherPending) {
                        $invoice->update(['status' => 'unpaid']);
                    }
                }
            }

            return ['payment' => $lockedPayment->fresh(['invoice.tenancy.user'])];
        });

        if (isset($result['error'])) {
            return back()->with('error', $result['error']);
        }

        $updatedPayment = $result['payment'];

        if ($updatedPayment->status === 'approved' && $updatedPayment->invoice?->tenancy?->user) {
            $updatedPayment->invoice->tenancy->user->notify(
                new PaymentVerifiedNotification($updatedPayment)
            );
        }

        return back()->with('success', 'Status pembayaran berhasil diperbarui.');
    }
}
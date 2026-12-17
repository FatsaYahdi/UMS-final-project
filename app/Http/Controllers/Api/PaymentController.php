<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePaymentRequest;
use App\Http\Requests\UpdatePaymentRequest;
use App\Http\Requests\VerifyPaymentRequest;
use App\Models\Payment;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PaymentController extends Controller
{
    public function index(): Response
    {
        $payments = Payment::with('invoice')
            ->latest()
            ->get();

        return Inertia::render('payments/index', [
            'payments' => $payments,
        ]);
    }

    public function store(StorePaymentRequest $request): RedirectResponse
    {
        Payment::create($request->validated());

        return back();
    }

    public function update(UpdatePaymentRequest $request, Payment $payment): RedirectResponse
    {
        $payment->update($request->validated());

        return back();
    }

    public function verify(VerifyPaymentRequest $request, Payment $payment): RedirectResponse
    {
        $data = $request->validated();

        $payment->update([
            'status' => $data['status'],
            'rejection_reason' => $data['status'] === 'rejected' ? ($data['rejection_reason'] ?? null) : null,
            'verified_at' => now(),
        ]);

        return back();
    }

    public function destroy(Payment $payment): RedirectResponse
    {
        $payment->delete();

        return back();
    }
}

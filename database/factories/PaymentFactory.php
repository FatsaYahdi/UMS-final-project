<?php

namespace Database\Factories;

use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Payment>
 */
class PaymentFactory extends Factory
{
    public function definition(): array
    {
        return [
            'invoice_id' => Invoice::factory(),
            'proof_path' => 'payment-proofs/sample.jpg',
            'status' => 'pending',
            'rejection_reason' => null,
            'paid_at' => now(),
            'verified_at' => null,
        ];
    }
}

<?php

namespace Database\Factories;

use App\Models\Invoice;
use App\Models\Tenancy;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Invoice>
 */
class InvoiceFactory extends Factory
{
    public function definition(): array
    {
        return [
            'tenancy_id' => Tenancy::factory(),
            'period' => now()->format('Y-m'),
            'amount' => 1500000,
            'due_date' => now()->addDays(7)->toDateString(),
            'status' => 'unpaid',
        ];
    }
}

<?php

namespace Database\Factories;

use App\Models\Room;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Room>
 */
class RoomFactory extends Factory
{
    public function definition(): array
    {
        return [
            'number' => strtoupper(fake()->unique()->bothify('?-##')),
            'price' => fake()->numberBetween(8, 35) * 100000,
            'status' => 'available',
            'notes' => null,
        ];
    }
}

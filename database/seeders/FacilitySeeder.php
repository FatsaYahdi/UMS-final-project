<?php

namespace Database\Seeders;

use App\Models\Facility;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FacilitySeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            ['name' => 'WiFi High Speed', 'price' => 50000, 'description' => 'Akses internet fiber optik 24 jam'],
            ['name' => 'Laundry Bulanan', 'price' => 100000, 'description' => 'Cuci setrika maksimal 20 kg per bulan'],
            ['name' => 'Parkir Motor', 'price' => 25000, 'description' => 'Area parkir tertutup dengan CCTV'],
            ['name' => 'Token Listrik Tambahan', 'price' => 75000, 'description' => 'Tambahan daya listrik kamar'],
            ['name' => 'Kebersihan Kamar', 'price' => 40000, 'description' => 'Pembersihan kamar 2x seminggu'],
        ];

        foreach ($items as $item) {
            Facility::updateOrCreate(
                ['name' => $item['name']],
                [
                    'price' => $item['price'],
                    'description' => $item['description'],
                    'is_active' => DB::raw('true'),
                ]
            );
        }
    }
}

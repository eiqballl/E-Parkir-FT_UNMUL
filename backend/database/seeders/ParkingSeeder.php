<?php

namespace Database\Seeders;

use App\Models\CrowdTrend;
use App\Models\ParkingArea;
use App\Models\ParkingSlot;
use Illuminate\Database\Seeder;

class ParkingSeeder extends Seeder
{
    public function run(): void
    {
        $areas = [
            [
                'slug' => 'masjaya-motor',
                'name' => 'Parkiran Masjaya',
                'short_name' => 'Masjaya · Motor',
                'building_id' => 'masjaya',
                'vehicle' => 'motor',
                'vehicle_label' => 'Motor',
                'block_label' => 'Area Khusus Motor · Blok Timur',
                'entry_label' => 'Pintu Masuk Parkiran Masjaya',
                'available_slots' => 28,
                'total_slots' => 80,
                'occupied_indices' => [1, 2, 4, 6, 7, 9, 10, 11, 13, 15, 16, 18, 20, 22, 24],
                'hint' => 'Area Masjaya Motor cenderung lengang pukul 12.00 sampai 14.30 (sekitar 40% terisi).',
                'sel_pct' => [16, 62, 65, 42, 36, 56, 30, 14],
            ],
            [
                'slug' => 'masjaya-mobil',
                'name' => 'Parkiran Masjaya',
                'short_name' => 'Masjaya · Mobil',
                'building_id' => 'masjaya',
                'vehicle' => 'mobil',
                'vehicle_label' => 'Mobil',
                'block_label' => 'Area Khusus Mobil · Blok Selatan',
                'entry_label' => 'Gerbang Mobil Masjaya',
                'available_slots' => 4,
                'total_slots' => 30,
                'occupied_indices' => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23],
                'hint' => 'Keterisian mobil Masjaya tinggi di jam kuliah pagi; disarankan datang sebelum 07.30.',
                'sel_pct' => [22, 78, 87, 74, 60, 54, 26, 10],
            ],
            [
                'slug' => 'gedung-c-motor',
                'name' => 'Parkiran Gedung C',
                'short_name' => 'Gedung C · Motor',
                'building_id' => 'gedung-c',
                'vehicle' => 'motor',
                'vehicle_label' => 'Motor',
                'block_label' => 'Area Khusus Motor · Blok Utara',
                'entry_label' => 'Pintu Masuk Gedung C',
                'available_slots' => 34,
                'total_slots' => 60,
                'occupied_indices' => [1, 2, 4, 5, 7, 8, 10, 12, 14, 17, 19, 21, 22],
                'hint' => 'Biasanya paling sepi pukul 13.00 sampai 15.00 (keterisian sekitar 35%).',
                'sel_pct' => [18, 76, 84, 58, 34, 64, 28, 12],
            ],
            [
                'slug' => 'gedung-c-mobil',
                'name' => 'Parkiran Gedung C',
                'short_name' => 'Gedung C · Mobil',
                'building_id' => 'gedung-c',
                'vehicle' => 'mobil',
                'vehicle_label' => 'Mobil',
                'block_label' => 'Area Khusus Mobil · Blok Barat',
                'entry_label' => 'Portal Mobil Gedung C',
                'available_slots' => 0,
                'total_slots' => 24,
                'occupied_indices' => range(1, 24),
                'hint' => 'Slot mobil Gedung C mulai padat pukul 08.00; alternatif terbaik setelah pukul 16.00.',
                'sel_pct' => [25, 88, 100, 92, 80, 68, 32, 14],
            ],
            [
                'slug' => 'gedung-d-motor',
                'name' => 'Parkiran Gedung D',
                'short_name' => 'Gedung D · Motor',
                'building_id' => 'gedung-d',
                'vehicle' => 'motor',
                'vehicle_label' => 'Motor',
                'block_label' => 'Area Khusus Motor · Blok Tengah',
                'entry_label' => 'Pintu Masuk Gedung D',
                'available_slots' => 12,
                'total_slots' => 70,
                'occupied_indices' => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 18, 19, 20, 21, 23],
                'hint' => 'Parkiran Gedung D Motor paling sepi menjelang sore setelah pukul 16.30.',
                'sel_pct' => [18, 76, 83, 70, 48, 64, 30, 12],
            ],
            [
                'slug' => 'gedung-d-mobil',
                'name' => 'Parkiran Gedung D',
                'short_name' => 'Gedung D · Mobil',
                'building_id' => 'gedung-d',
                'vehicle' => 'mobil',
                'vehicle_label' => 'Mobil',
                'block_label' => 'Area Khusus Mobil · Blok Timur',
                'entry_label' => 'Gerbang Mobil Gedung D',
                'available_slots' => 14,
                'total_slots' => 36,
                'occupied_indices' => [1, 3, 4, 6, 7, 8, 10, 11, 13, 15, 16, 18, 20, 22, 23],
                'hint' => 'Slot mobil Gedung D relatif stabil; tersedia cukup banyak ruang setelah pukul 14.00.',
                'sel_pct' => [16, 58, 61, 56, 40, 44, 20, 10],
            ],
        ];

        $rows = ['A', 'B', 'C', 'D'];
        $hours = ['06.00', '08.00', '10.00', '12.00', '14.00', '16.00', '18.00', '20.00'];
        $axisLabels = ['06', '08', '10', '12', '14', '16', '18', '20'];
        $dayModifiers = [
            'Sen' => 4,
            'Sel' => 0,
            'Rab' => -2,
            'Kam' => -4,
            'Jum' => -6,
            'Sab' => -38,
            'Min' => -55,
        ];

        foreach ($areas as $data) {
            $area = ParkingArea::updateOrCreate(
                ['slug' => $data['slug']],
                [
                    'name' => $data['name'],
                    'short_name' => $data['short_name'],
                    'building_id' => $data['building_id'],
                    'vehicle' => $data['vehicle'],
                    'vehicle_label' => $data['vehicle_label'],
                    'block_label' => $data['block_label'],
                    'entry_label' => $data['entry_label'],
                    'available_slots' => $data['available_slots'],
                    'total_slots' => $data['total_slots'],
                ]
            );

            $occupiedSet = array_flip($data['occupied_indices']);
            for ($i = 1; $i <= 24; $i++) {
                $rowChar = $rows[intdiv($i - 1, 6)];
                $colNum = (($i - 1) % 6) + 1;
                $code = $rowChar . '0' . $colNum;

                ParkingSlot::updateOrCreate(
                    ['parking_area_id' => $area->id, 'code' => $code],
                    ['occupied' => isset($occupiedSet[$i])]
                );
            }

            foreach ($dayModifiers as $day => $delta) {
                foreach ($hours as $idx => $hour) {
                    $pct = max(6, min(100, $data['sel_pct'][$idx] + $delta));
                    CrowdTrend::updateOrCreate(
                        [
                            'parking_area_id' => $area->id,
                            'day_code' => $day,
                            'hour' => $hour,
                        ],
                        [
                            'axis_label' => $axisLabels[$idx],
                            'occupancy_pct' => $pct,
                            'quietest_hint' => $data['hint'],
                        ]
                    );
                }
            }
        }
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ParkingArea;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ParkingAreaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $vehicle = $request->query('vehicle');

        $query = ParkingArea::query()->with(['slots' => fn ($q) => $q->orderBy('code')]);

        if (in_array($vehicle, ['motor', 'mobil'], true)) {
            $query->where('vehicle', $vehicle);
        }

        $areas = $query->orderBy('id')->get();

        $allAreas = ParkingArea::all();
        $totalAvailable = $allAreas->sum('available_slots');
        $totalSlots = $allAreas->sum('total_slots');

        return response()->json([
            'summary' => [
                'total_available' => $totalAvailable,
                'total_slots' => $totalSlots,
                'active_areas' => $allAreas->count(),
                'last_updated' => now('Asia/Makassar')->format('H.i') . ' WITA',
            ],
            'data' => $areas->map(fn (ParkingArea $area) => $this->formatArea($area, includeSlots: true)),
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $area = ParkingArea::query()
            ->where('slug', $slug)
            ->with(['slots' => fn ($q) => $q->orderBy('code')])
            ->firstOrFail();

        return response()->json([
            'data' => $this->formatArea($area, includeSlots: true),
        ]);
    }

    public function trends(string $slug, Request $request): JsonResponse
    {
        $area = ParkingArea::query()
            ->where('slug', $slug)
            ->with(['trends' => fn ($q) => $q->orderBy('id')])
            ->firstOrFail();

        $days = $area->trends->groupBy('day_code')->map(function ($points) {
            return $points->map(function ($point) {
                $pct = $point->occupancy_pct;
                $level = $pct > 75 ? 'Ramai' : ($pct >= 40 ? 'Sedang' : 'Sepi');

                return [
                    'hour' => $point->hour,
                    'axisLabel' => $point->axis_label,
                    'pct' => $pct,
                    'level' => $level,
                    'isCurrent' => $point->hour === '10.00',
                ];
            })->values();
        });

        $hint = $area->trends->first()?->quietest_hint
            ?? 'Pantau jam kuliah untuk memilih slot terbaik.';

        return response()->json([
            'area_id' => $area->slug,
            'quietest_hint' => $hint,
            'days' => $days,
        ]);
    }

    private function formatArea(ParkingArea $area, bool $includeSlots = false): array
    {
        $payload = [
            'id' => $area->slug,
            'name' => $area->name,
            'shortName' => $area->short_name,
            'buildingId' => $area->building_id,
            'vehicle' => $area->vehicle,
            'vehicleLabel' => $area->vehicle_label,
            'blockLabel' => $area->block_label,
            'entryLabel' => $area->entry_label,
            'availableSlots' => $area->available_slots,
            'totalSlots' => $area->total_slots,
            'status' => $area->computed_status,
        ];

        if ($includeSlots) {
            $payload['slots'] = $area->slots->map(fn ($slot) => [
                'id' => $slot->code,
                'code' => $slot->code,
                'occupied' => $slot->occupied,
            ])->values();
        }

        return $payload;
    }
}

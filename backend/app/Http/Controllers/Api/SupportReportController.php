<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SupportReport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupportReportController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nim' => ['nullable', 'string', 'max:20'],
            'topic' => ['required', 'string', 'max:120'],
            'message' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        $report = SupportReport::create([
            'nim' => $validated['nim'] ?? null,
            'topic' => $validated['topic'],
            'message' => $validated['message'],
            'status' => 'open',
        ]);

        return response()->json([
            'message' => 'Laporan kendala berhasil dikirim ke pengelola parkir FT Unmul.',
            'data' => [
                'id' => $report->id,
                'topic' => $report->topic,
                'submitted_at' => now('Asia/Makassar')->format('H.i') . ' WITA',
            ],
        ], 201);
    }
}

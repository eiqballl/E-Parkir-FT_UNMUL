<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nim' => ['required', 'string', 'min:8', 'max:20', 'regex:/^\d+$/'],
            'password' => ['required', 'string', 'min:1'],
        ]);

        $nim = $validated['nim'];
        $name = $nim === '2509116041'
            ? 'Ahmad Fajar Novia'
            : 'Mahasiswa ' . substr($nim, -4);

        $prodiMap = [
            '0901' => 'Teknik Sipil',
            '0902' => 'Teknik Industri',
            '0903' => 'Teknik Pertambangan',
            '0904' => 'Teknik Lingkungan',
            '0907' => 'Teknik Elektro',
            '0908' => 'Teknik Kimia',
            '0909' => 'Teknik Mesin',
            '0910' => 'Informatika',
            '0911' => 'Sistem Informasi',
            '0912' => 'Arsitektur',
        ];
        $prodiPrefix = substr($nim, 2, 4);
        $prodi = $prodiMap[$prodiPrefix] ?? 'Informatika';

        return response()->json([
            'message' => 'Berhasil masuk.',
            'user' => [
                'nim' => $nim,
                'name' => $name,
                'faculty' => $prodi . ' · Fakultas Teknik',
            ],
            'token' => base64_encode($nim . '|' . now()->timestamp),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        return response()->json([
            'message' => 'Sesi berhasil dihapus.',
        ]);
    }
}

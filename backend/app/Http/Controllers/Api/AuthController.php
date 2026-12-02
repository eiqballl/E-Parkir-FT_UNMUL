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
        $name = $nim === '2209106042'
            ? 'Raka Pratama'
            : 'Mahasiswa ' . substr($nim, -4);

        return response()->json([
            'message' => 'Berhasil masuk melalui AIS Unmul.',
            'user' => [
                'nim' => $nim,
                'name' => $name,
                'faculty' => 'Fakultas Teknik · AIS Unmul',
            ],
            'token' => base64_encode($nim . '|' . now()->timestamp),
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        return response()->json([
            'message' => 'Sesi AIS berhasil dihapus.',
        ]);
    }
}

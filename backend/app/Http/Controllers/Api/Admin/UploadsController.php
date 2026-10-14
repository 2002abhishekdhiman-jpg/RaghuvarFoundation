<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * POST /api/v1/admin/uploads — file → Cloudinary.
 *
 * Site Content ke "Image URL" fields ke saath diya gaya "Upload" button is
 * endpoint ko call karta hai. Request server se signed hoti hai (timestamp +
 * SHA-1 signature), isliye CLOUDINARY_API_SECRET sirf backend/.env me rehta
 * hai — client par kabhi expose nahi hota.
 *
 * Signature rule (Cloudinary docs):
 *   file, cloud_name, resource_type aur api_key string-to-sign me kabhi
 *   nahi jaate. Baaki sab params alphabetically sort karke
 *   "name=value" & se join, phir bina kisi separator ke api_secret lagakar
 *   SHA-1 → hex digest.
 */
class UploadsController extends Controller
{
    /** Cloudinary string-to-sign → SHA-1 signature. */
    protected static function sign(array $params, string $apiSecret): string
    {
        ksort($params);

        $string = implode('&', array_map(
            static fn ($key, $value) => $key.'='.$value,
            array_keys($params),
            array_values($params),
        ));

        return sha1($string.$apiSecret);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file' => [
                'required',
                'file',
                'max:10240', // 10 MB
                'mimes:jpg,jpeg,png,gif,webp,avif',
                'mimetypes:image/jpeg,image/png,image/gif,image/webp,image/avif',
            ],
            'folder' => ['nullable', 'string', 'max:120', 'regex:/^[A-Za-z0-9][A-Za-z0-9_\/-]*$/'],
        ]);

        $config = config('cloudinary');

        if (empty($config['cloud_name']) || empty($config['api_key']) || empty($config['api_secret'])) {
            return response()->json([
                'success' => false,
                'message' => 'Cloudinary not configured — backend/.env me CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY aur CLOUDINARY_API_SECRET set karein.',
            ], 503);
        }

        $file = $request->file('file');
        $mime = (string) $file->getMimeType();
        $resourceType = str_starts_with($mime, 'video/') ? 'video' : 'image';

        // Yehi params sign honge aur yehi body me jayenge.
        $params = array_filter([
            'timestamp' => (string) time(),
            'folder' => $request->input('folder') ?: ($config['folder'] ?? null),
        ], static fn ($value) => $value !== null && $value !== '');

        $url = sprintf(
            'https://api.cloudinary.com/v1_1/%s/%s/upload',
            rawurlencode((string) $config['cloud_name']),
            $resourceType,
        );

        try {
            $response = Http::attach(
                'file',
                (string) file_get_contents($file->getPathname()),
                $file->getClientOriginalName(),
                ['Content-Type' => $mime],
            )->post($url, $params + [
                'api_key' => (string) $config['api_key'],
                'signature' => self::sign($params, (string) $config['api_secret']),
            ]);
        } catch (\Throwable $e) {
            Log::error('Cloudinary unreachable: '.$e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Cloudinary tak upload nahi ho paya — network ya server error.',
            ], 502);
        }

        if (! $response->successful()) {
            $message = $response->json('error.message') ?? 'Cloudinary rejected the upload.';
            Log::warning('Cloudinary upload rejected', [
                'status' => $response->status(),
                'error' => $message,
            ]);

            return response()->json(['success' => false, 'message' => $message], 502);
        }

        $payload = $response->json() ?? [];

        return response()->json([
            'success' => true,
            'message' => 'Uploaded to Cloudinary',
            'data' => [
                'url' => $payload['secure_url'] ?? null,
                'public_id' => $payload['public_id'] ?? null,
                'width' => $payload['width'] ?? null,
                'height' => $payload['height'] ?? null,
                'bytes' => $payload['bytes'] ?? null,
                'format' => $payload['format'] ?? null,
            ],
        ]);
    }
}

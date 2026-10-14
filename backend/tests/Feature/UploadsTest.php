<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/**
 * POST /api/v1/admin/uploads — Site Content ke "Image URL" fields ka Upload button.
 * — auth + media.upload permission gate
 * — Cloudinary signed request (sorted "k=v" + api_secret → SHA-1)
 * — secure_url wapas
 * — bad file / unconfigured Cloudinary
 */
class UploadsTest extends TestCase
{
    use RefreshDatabase;

    /** phpunit.xml me set kiya hua CLOUDINARY_API_SECRET. */
    private const SECRET = 'test-secret';

    private function seedAndLogin(string $roleSlug): array
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::whereHas('role', fn ($q) => $q->where('slug', $roleSlug))->firstOrFail();

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => match ($roleSlug) {
                'super-admin' => 'SuperAdmin@123',
                'admin' => 'Admin@12345',
                default => 'Staff@12345',
            },
        ]);

        return [$user, $response->json('data.token')];
    }

    private function fakeCloudinary(): void
    {
        Http::fake([
            'api.cloudinary.com/*' => Http::response([
                'secure_url' => 'https://res.cloudinary.com/demo-cloud/image/upload/v1/raghuvar/site/hero.jpg',
                'public_id' => 'raghuvar/site/hero',
                'width' => 40,
                'height' => 20,
                'bytes' => 1234,
                'format' => 'jpg',
                'resource_type' => 'image',
            ], 200),
        ]);
    }

    /**
     * Multipart body list of parts hota hai ([name, contents, ...]);
     * usko name => contents map me badalte hain.
     */
    private static function fields(ClientRequest $request): array
    {
        $data = $request->data();

        if (! is_array($data)) {
            return [];
        }

        if (! array_is_list($data)) {
            return $data;
        }

        $fields = [];
        foreach ($data as $part) {
            if (is_array($part) && isset($part['name'])) {
                $fields[$part['name']] = $part['contents'] ?? null;
            }
        }

        return $fields;
    }

    public function test_requires_authentication(): void
    {
        $this->postJson('/api/v1/admin/uploads')->assertStatus(401);
    }

    public function test_requires_media_upload_permission(): void
    {
        [, $token] = $this->seedAndLogin('staff');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/admin/uploads')
            ->assertStatus(403);
    }

    public function test_super_admin_upload_is_signed_and_returns_secure_url(): void
    {
        $this->fakeCloudinary();
        [, $token] = $this->seedAndLogin('super-admin');

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->post('/api/v1/admin/uploads', [
                'file' => UploadedFile::fake()->image('hero.jpg', 40, 20),
            ])
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.format', 'jpg')
            ->assertJsonPath('data.public_id', 'raghuvar/site/hero');

        $this->assertStringStartsWith(
            'https://res.cloudinary.com/',
            $response->json('data.url'),
        );

        Http::assertSent(function (ClientRequest $request) {
            if ($request->url() !== 'https://api.cloudinary.com/v1_1/demo-cloud/image/upload') {
                return false;
            }

            $fields = self::fields($request);

            // file / cloud_name / resource_type / api_key sign me nahi jaate.
            $stringToSign = 'folder='.($fields['folder'] ?? '').'&timestamp='.($fields['timestamp'] ?? '');

            return isset($fields['signature'], $fields['api_key'], $fields['timestamp'])
                && $fields['signature'] === sha1($stringToSign.self::SECRET)
                && isset($fields['file'])
                && str_contains((string) $fields['file'], "\xFF\xD8"); // JPEG magic bytes
        });
    }

    public function test_custom_folder_is_forwarded_and_signed(): void
    {
        $this->fakeCloudinary();
        [, $token] = $this->seedAndLogin('super-admin');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->post('/api/v1/admin/uploads', [
                'file' => UploadedFile::fake()->image('slide.png', 10, 10),
                'folder' => 'raghuvar/hero',
            ])
            ->assertStatus(200);

        Http::assertSent(function (ClientRequest $request) {
            $fields = self::fields($request);
            $stringToSign = 'folder=raghuvar/hero&timestamp='.($fields['timestamp'] ?? '');

            return ($fields['folder'] ?? null) === 'raghuvar/hero'
                && ($fields['signature'] ?? null) === sha1($stringToSign.self::SECRET);
        });
    }

    public function test_rejects_non_image_file(): void
    {
        [, $token] = $this->seedAndLogin('super-admin');

        $this->withHeaders(['Authorization' => "Bearer {$token}", 'Accept' => 'application/json'])
            ->post('/api/v1/admin/uploads', [
                'file' => UploadedFile::fake()->create('notes.pdf', 10, 'application/pdf'),
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('file');
    }

    public function test_rejects_missing_file(): void
    {
        [, $token] = $this->seedAndLogin('super-admin');

        $this->withHeaders(['Authorization' => "Bearer {$token}", 'Accept' => 'application/json'])
            ->post('/api/v1/admin/uploads')
            ->assertStatus(422)
            ->assertJsonValidationErrors('file');
    }

    public function test_unconfigured_cloudinary_returns_503(): void
    {
        Http::fake(); // Cloudinary kabhi call hi nahi hona chahiye
        config(['cloudinary.cloud_name' => null, 'cloudinary.api_key' => null, 'cloudinary.api_secret' => null]);

        [, $token] = $this->seedAndLogin('super-admin');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->post('/api/v1/admin/uploads', [
                'file' => UploadedFile::fake()->image('hero.jpg', 20, 20),
            ])
            ->assertStatus(503);

        Http::assertNothingSent();
    }
}

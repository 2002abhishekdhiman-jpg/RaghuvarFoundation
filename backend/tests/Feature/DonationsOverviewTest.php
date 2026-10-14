<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\Campaign;
use App\Models\Cause;
use App\Models\Donation;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * GET /api/v1/admin/dashboard/donations-overview
 * — permission gate
 * — data-scope (branch admin sees only own-branch campaign donations)
 * — zero-filled buckets
 * — custom range validation
 */
class DonationsOverviewTest extends TestCase
{
    use RefreshDatabase;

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

    private function makeDonation(array $attrs = []): Donation
    {
        $createdAt = $attrs['created_at'] ?? null;
        unset($attrs['created_at']); // created_at fillable nahi

        $donation = Donation::create(array_merge([
            'donation_number' => 'DON-' . uniqid(),
            'donor_name' => 'Test Donor',
            'donor_email' => uniqid() . '@example.com',
            'amount' => 1000,
            'donation_type' => 'one_time',
            'payment_status' => 'success',
        ], $attrs));

        if ($createdAt) {
            $donation->created_at = $createdAt;
            $donation->save();
        }

        return $donation;
    }

    public function test_requires_donations_view_permission(): void
    {
        [, $token] = $this->seedAndLogin('staff');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard/donations-overview')
            ->assertStatus(403);
    }

    public function test_super_admin_gets_zero_filled_series(): void
    {
        [, $token] = $this->seedAndLogin('super-admin');

        $this->makeDonation(['amount' => 500]);

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard/donations-overview?range=7d')
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.range.group', 'day');

        $series = $response->json('data.series');
        $this->assertCount(7, $series); // 7 din, zero-filled
        $this->assertSame(
            array_map(fn ($p) => $p['period'], $series),
            collect(range(0, 6))->map(fn ($i) => now()->subDays(6 - $i)->format('Y-m-d'))->all(),
        );
        $this->assertEquals(500, $response->json('data.summary.total_amount'));
        $this->assertSame(1, $response->json('data.summary.total_count'));
    }

    public function test_pending_donations_are_excluded(): void
    {
        [, $token] = $this->seedAndLogin('super-admin');

        $this->makeDonation(['amount' => 100, 'payment_status' => 'pending']);
        $this->makeDonation(['amount' => 200, 'payment_status' => 'failed']);
        $this->makeDonation(['amount' => 300, 'payment_status' => 'success']);

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard/donations-overview?range=7d')
            ->assertStatus(200)
            ->assertJsonPath('data.summary.total_amount', 300)
            ->assertJsonPath('data.summary.total_count', 1);
    }

    public function test_branch_admin_scope_is_applied(): void
    {
        $this->seed(DatabaseSeeder::class);

        // Branch admin (OWN_BRANCH), Meerut branch
        $branchAdmin = User::whereHas('role', fn ($q) => $q->where('slug', 'admin'))
            ->where('data_scope', User::SCOPE_OWN_BRANCH)
            ->firstOrFail();

        $token = $this->postJson('/api/v1/auth/login', [
            'email' => $branchAdmin->email,
            'password' => 'Admin@12345',
        ])->json('data.token');

        // Seeder campaigns nahi banata — test ke liye banate hain
        $ownCampaign = Campaign::create([
            'cause_id' => Cause::firstOrFail()->id,
            'branch_id' => $branchAdmin->branch_id,
            'title' => 'Own branch campaign',
            'slug' => 'own-branch-campaign-' . uniqid(),
            'status' => 'published',
            'goal_amount' => 100000,
            'raised_amount' => 0,
        ]);
        $otherBranch = Branch::where('id', '!=', $branchAdmin->branch_id)->firstOrFail();
        $otherCampaign = Campaign::create([
            'cause_id' => Cause::firstOrFail()->id,
            'branch_id' => $otherBranch->id,
            'title' => 'Other branch campaign',
            'slug' => 'other-branch-campaign-' . uniqid(),
            'status' => 'published',
            'goal_amount' => 100000,
            'raised_amount' => 0,
        ]);

        $this->makeDonation(['amount' => 1000, 'campaign_id' => $ownCampaign->id]);
        $this->makeDonation(['amount' => 9999, 'campaign_id' => $otherCampaign->id]);
        $this->makeDonation(['amount' => 50, 'campaign_id' => null]); // global, scope se bahar nahi

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard/donations-overview?range=30d')
            ->assertStatus(200);

        // API response cache ho sakta hai — per-user key, isliye dobara login user same rehta hai.
        // Pehle hi response me amount check karte hain:
        $this->assertEquals(1050, $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard/donations-overview?range=30d')
            ->json('data.summary.total_amount'));
    }

    public function test_custom_range_requires_from_and_to(): void
    {
        [, $token] = $this->seedAndLogin('super-admin');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard/donations-overview?range=custom')
            ->assertStatus(422);

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard/donations-overview?range=custom&from=2026-01-01&to=2026-03-01')
            ->assertStatus(200)
            ->assertJsonPath('data.range.group', 'week'); // > 31 din → week
    }

    public function test_invalid_range_is_rejected(): void
    {
        [, $token] = $this->seedAndLogin('super-admin');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard/donations-overview?range=5y')
            ->assertStatus(422);
    }

    public function test_compare_returns_previous_period_amounts(): void
    {
        [, $token] = $this->seedAndLogin('super-admin');

        $this->makeDonation(['amount' => 700, 'created_at' => now()->subDays(10)]);
        $this->makeDonation(['amount' => 300, 'created_at' => now()]);

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard/donations-overview?range=7d&compare=1')
            ->assertStatus(200);

        $this->assertEquals(300, $response->json('data.summary.total_amount'));
        $this->assertEquals(700, $response->json('data.summary.previous_total_amount'));
    }
}

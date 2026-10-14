<?php

namespace Tests\Feature;

use App\Models\BlogPost;
use App\Models\Campaign;
use App\Models\Cause;
use App\Models\Event;
use App\Models\Setting;
use App\Models\TeamMember;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Public content endpoints (site ko dynamic banane wale):
 * — /events: sirf published + upcoming; detail draft par 404
 * — /blog: sirf published; detail me content + author
 * — /causes: campaign goal/raised progress sums
 * — admin/model save par public cache flush hota hai
 */
class PublicContentTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function makeEvent(array $attrs): Event
    {
        return Event::create(array_merge([
            'title' => 'Test Event',
            'slug' => 'test-event',
            'start_at' => now()->addDays(5)->setTime(10, 0),
            'status' => 'published',
        ], $attrs));
    }

    private function makePost(array $attrs): BlogPost
    {
        return BlogPost::create(array_merge([
            'title' => 'Test Post',
            'slug' => 'test-post',
            'status' => 'published',
            'published_at' => now(),
        ], $attrs));
    }

    public function test_events_list_returns_only_published_upcoming(): void
    {
        $this->makeEvent(['slug' => 'draft-event', 'status' => 'draft']);
        $this->makeEvent(['slug' => 'past-event', 'start_at' => now()->subDays(3)]);

        $response = $this->getJson('/api/v1/events')->assertOk();

        $slugs = collect($response->json('data'))->pluck('slug');
        $this->assertContains('help-children', $slugs);   // seeded demo event
        $this->assertNotContains('draft-event', $slugs);
        $this->assertNotContains('past-event', $slugs);

        // card fields (badge/venue/start_at) payload me hone chahiye
        $first = collect($response->json('data'))->firstWhere('slug', 'help-children');
        $this->assertNotNull($first['badge'] ?? null);
        $this->assertNotNull($first['venue'] ?? null);
        $this->assertNotNull($first['start_at'] ?? null);
    }

    public function test_event_detail_shows_published_and_404s_draft(): void
    {
        $this->getJson('/api/v1/events/help-children')
            ->assertOk()
            ->assertJsonPath('data.slug', 'help-children')
            ->assertJsonPath('data.status', 'published');

        $this->makeEvent(['slug' => 'draft-event', 'status' => 'draft']);
        $this->getJson('/api/v1/events/draft-event')->assertNotFound();

        $this->getJson('/api/v1/events/never-existed')->assertNotFound();
    }

    public function test_blog_list_returns_published_posts_with_author(): void
    {
        $this->makePost(['slug' => 'draft-post', 'status' => 'draft']);

        $response = $this->getJson('/api/v1/blog')->assertOk();

        $slugs = collect($response->json('data'))->pluck('slug');
        $this->assertContains('your-donation', $slugs);   // seeded demo post
        $this->assertNotContains('draft-post', $slugs);

        $post = collect($response->json('data'))->firstWhere('slug', 'your-donation');
        $this->assertNotEmpty($post['author']['name'] ?? null);
        $this->assertNotEmpty($post['published_at'] ?? null);
    }

    public function test_blog_detail_returns_content_or_404(): void
    {
        $this->getJson('/api/v1/blog/your-donation')
            ->assertOk()
            ->assertJsonPath('data.slug', 'your-donation');
        $this->assertNotEmpty($this->getJson('/api/v1/blog/your-donation')->json('data.content'));

        $this->makePost(['slug' => 'draft-post', 'status' => 'draft']);
        $this->getJson('/api/v1/blog/draft-post')->assertNotFound();

        $this->getJson('/api/v1/blog/never-existed')->assertNotFound();
    }

    public function test_cause_cards_include_campaign_progress(): void
    {
        $cause = Cause::create([
            'title' => 'Water Wells',
            'slug' => 'water-wells',
            'status' => 'active',
        ]);
        Campaign::create([
            'cause_id' => $cause->id,
            'title' => 'Well 1',
            'slug' => 'well-1',
            'status' => 'published',
            'goal_amount' => 100000,
            'raised_amount' => 40000,
        ]);
        // draft campaign progress count nahi hona chahiye
        Campaign::create([
            'cause_id' => $cause->id,
            'title' => 'Draft Campaign',
            'slug' => 'draft-campaign',
            'status' => 'draft',
            'goal_amount' => 999,
            'raised_amount' => 111,
        ]);

        $row = collect($this->getJson('/api/v1/causes')->assertOk()->json('data'))
            ->firstWhere('slug', 'water-wells');

        $this->assertNotNull($row);
        $this->assertEquals(100000, $row['goal']);
        $this->assertEquals(40000, $row['raised']);
    }

    public function test_cause_save_flushes_public_cache(): void
    {
        $before = collect($this->getJson('/api/v1/causes')->json('data'))->count();

        // model save → FlushesPublicCache hook → version bump → fresh fetch
        Cause::create(['title' => 'Fresh Cause', 'slug' => 'fresh-cause', 'status' => 'active']);

        $after = collect($this->getJson('/api/v1/causes')->json('data'))->count();
        $this->assertSame($before + 1, $after);
    }

    public function test_home_payload_includes_site_hero_team_and_stat_prefix(): void
    {
        // settings + stats defaults DatabaseSeeder se aate hain
        TeamMember::create(['name' => 'Asha Rao', 'designation' => 'Volunteer', 'status' => 'active']);

        $data = $this->getJson('/api/v1/home')->assertOk()->json('data');

        $this->assertSame('Raghuvar Foundation', $data['site']['name']);
        $this->assertSame('Give The Child The Gift Of Education.', $data['hero']['title']);
        $this->assertNotEmpty($data['about']['text']);
        $this->assertNotEmpty($data['donate']['title']);
        $this->assertNotEmpty($data['partners']);
        $this->assertSame('Asha Rao', $data['team'][0]['name']);

        $fund = collect($data['impact_statistics'])->firstWhere('title', 'Total Fund Raised');
        $this->assertSame('₹', $fund['prefix'] ?? null);
    }

    public function test_setting_change_flushes_public_cache(): void
    {
        $this->getJson('/api/v1/home')->assertOk(); // pehla call → cache warm

        $setting = Setting::where('key', 'hero.title')->firstOrFail();
        $setting->update(['value' => 'Fresh Hero Title']);

        $this->assertSame(
            'Fresh Hero Title',
            $this->getJson('/api/v1/home')->json('data.hero.title'),
        );
    }

    public function test_admin_can_update_setting_value(): void
    {
        // Regression: BaseCrudController::unique() ka return type galat tha —
        // settings/roles/branches/newsletter ke store/update 500 hote the.
        $user = User::whereHas('role', fn ($q) => $q->where('slug', 'super-admin'))->firstOrFail();
        $token = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'SuperAdmin@123',
        ])->json('data.token');

        $row = Setting::where('key', 'hero.title')->firstOrFail();

        $this->withToken($token)
            ->patchJson("/api/v1/admin/settings/{$row->id}", [
                'key' => 'hero.title',
                'value' => 'Updated Hero Title',
                'type' => 'text',
                'group' => 'home',
            ])
            ->assertOk();

        $this->assertSame(
            'Updated Hero Title',
            $this->getJson('/api/v1/home')->json('data.hero.title'),
        );
    }

    public function test_cause_detail_includes_program_fields(): void
    {
        $data = $this->getJson('/api/v1/causes/education')->assertOk()->json('data');

        $this->assertSame('Education', $data['nav_label']);
        $this->assertSame('School & Learning', $data['eyebrow']);
        $this->assertSame('Books, Bags & Uniforms', $data['points'][0]['title'] ?? null);
        $this->assertSame('Children Supported', $data['stats'][0]['label'] ?? null);
    }

    public function test_admin_can_save_program_points_as_json(): void
    {
        $user = User::whereHas('role', fn ($q) => $q->where('slug', 'super-admin'))->firstOrFail();
        $login = $this->postJson('/api/v1/auth/login', [
            'email' => $user->email,
            'password' => 'SuperAdmin@123',
        ]);
        $token = $login->json('data.token');

        $res = $this->withToken($token)->postJson('/api/v1/admin/causes', [
            'title' => 'Well Project',
            'nav_label' => 'Wells',
            'eyebrow' => 'Clean Water',
            'points' => json_encode([['title' => 'Deep Wells', 'text' => 'Clean drinking water for villages.']]),
            'stats' => json_encode([['label' => 'Villages', 'value' => 12]]),
        ]);

        $res->assertCreated();
        $this->assertSame('Deep Wells', $res->json('data.points.0.title'));
        $this->assertSame(12, $res->json('data.stats.0.value'));
    }
}

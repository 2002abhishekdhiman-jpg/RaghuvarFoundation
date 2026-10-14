<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use App\Models\ContactMessage;
use App\Models\NewsletterSubscriber;
use App\Models\Cause;
use App\Models\Event;
use App\Models\Setting;
use App\Support\PublicCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PublicController extends Controller
{
    /**
     * GET /api/v1/home — homepage aggregation (cached).
     * Public API never returns beneficiary data or PII.
     */
    public function home(): JsonResponse
    {
        $data = Cache::remember(PublicCache::key('api:home'), 300, function () {
            return [
                'announcements' => \App\Models\Announcement::query()
                    ->where('status', 'active')
                    ->where(fn ($q) => $q->whereNull('start_at')->orWhere('start_at', '<=', now()))
                    ->where(fn ($q) => $q->whereNull('end_at')->orWhere('end_at', '>=', now()))
                    ->orderByDesc('start_at')
                    ->limit(3)
                    ->get(['id', 'title', 'description', 'link']),

                'impact_statistics' => \App\Models\ImpactStatistic::query()
                    ->where('status', 'active')
                    ->orderBy('sort_order')
                    ->get(['id', 'title', 'value', 'prefix', 'suffix', 'description', 'icon']),

                // ---- Site copy (settings key-value) — admin se editable ----
                'site' => $this->settingsMap([
                    'name' => 'site.name',
                    'phone' => 'site.phone',
                    'email' => 'site.email',
                    'address' => 'site.address',
                ]),
                'hero' => array_merge($this->settingsMap([
                    'eyebrow' => 'hero.eyebrow',
                    'title' => 'hero.title',
                    'cta_label' => 'hero.cta_label',
                    'cta_href' => 'hero.cta_href',
                    'image' => 'hero.image',
                ]), [
                    // Carousel slides (JSON array of URLs) — admin repeater se.
                    'images' => $this->jsonList('hero.images'),
                ]),
                'about' => $this->settingsMap([
                    'eyebrow' => 'about.eyebrow',
                    'title' => 'about.title',
                    'text' => 'about.text',
                    'cta_label' => 'about.cta_label',
                    'image' => 'about.image',
                ]),
                'donate' => $this->settingsMap([
                    'title' => 'donate.title',
                    'cta_label' => 'donate.cta_label',
                ]),
                'partners' => $this->partners(),

                // Inner pages ka copy — Admin → Site Content ke tabs se.
                'pages' => [
                    'about' => $this->settingsMap([
                        'eyebrow' => 'page.about.eyebrow',
                        'title' => 'page.about.title',
                        'pillar1_title' => 'page.about.pillar1_title',
                        'pillar1_text' => 'page.about.pillar1_text',
                        'pillar2_title' => 'page.about.pillar2_title',
                        'pillar2_text' => 'page.about.pillar2_text',
                        'pillar3_title' => 'page.about.pillar3_title',
                        'pillar3_text' => 'page.about.pillar3_text',
                    ]),
                    'events' => $this->settingsMap([
                        'eyebrow' => 'page.events.eyebrow',
                        'title' => 'page.events.title',
                        'cta_title' => 'page.events.cta_title',
                        'cta_text' => 'page.events.cta_text',
                        'cta_primary_label' => 'page.events.cta_primary_label',
                        'cta_primary_href' => 'page.events.cta_primary_href',
                        'cta_secondary_label' => 'page.events.cta_secondary_label',
                        'cta_secondary_href' => 'page.events.cta_secondary_href',
                    ]),
                    'blog' => $this->settingsMap([
                        'eyebrow' => 'page.blog.eyebrow',
                        'title' => 'page.blog.title',
                        'cta_title' => 'page.blog.cta_title',
                        'cta_text' => 'page.blog.cta_text',
                        'cta_primary_label' => 'page.blog.cta_primary_label',
                        'cta_primary_href' => 'page.blog.cta_primary_href',
                        'cta_secondary_label' => 'page.blog.cta_secondary_label',
                        'cta_secondary_href' => 'page.blog.cta_secondary_href',
                    ]),
                ],

                // Team — hero ke avatars + "Meet Our Volunteers" strip
                'team' => \App\Models\TeamMember::query()
                    ->where('status', 'active')
                    ->orderBy('sort_order')
                    ->limit(8)
                    ->get(['id', 'name', 'designation', 'image']),

                // Cause cards ke liye campaign goal/raised sums bhi (progress bar)
                'causes' => $this->causeRows(6),

                'featured_campaign' => \App\Models\Campaign::query()
                    ->where('status', 'published')
                    ->where('is_featured', true)
                    ->with('cause:id,title,slug')
                    ->first(['id', 'cause_id', 'title', 'slug', 'short_description', 'cover_image', 'goal_amount', 'raised_amount']),

                'testimonials' => \App\Models\Testimonial::query()
                    ->where('status', 'active')
                    ->orderBy('sort_order')
                    ->limit(6)
                    ->get(['id', 'name', 'designation', 'image', 'content']),

                'events' => $this->upcomingEvents(3),

                'gallery' => \App\Models\GalleryImage::query()
                    ->where('status', 'active')
                    ->orderBy('sort_order')
                    ->limit(8)
                    ->get(['id', 'file_path', 'alt_text', 'caption']),

                'blog_posts' => $this->blogRows(3),
            ];
        });

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $data]);
    }

    /**
     * GET /api/v1/causes
     */
    public function causes(): JsonResponse
    {
        $causes = Cache::remember(PublicCache::key('api:causes'), 300, fn () => $this->causeRows(null, [
            'id', 'title', 'slug', 'short_description', 'description', 'image', 'icon', 'meta_title', 'meta_description',
        ]));

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $causes]);
    }

    /**
     * GET /api/v1/causes/{slug}
     */
    public function causeShow(string $slug): JsonResponse
    {
        $cause = Cache::remember(PublicCache::key("api:causes:{$slug}"), 300, function () use ($slug) {
            return Cause::query()
                ->where('slug', $slug)
                ->where('status', 'active')
                ->with(['campaigns' => fn ($q) => $q->where('status', 'published')->select('id', 'cause_id', 'title', 'slug', 'short_description', 'cover_image', 'goal_amount', 'raised_amount')])
                ->first([
                    'id', 'title', 'slug', 'short_description', 'description', 'image', 'icon',
                    'nav_label', 'eyebrow', 'accent', 'points', 'stats', 'meta_title', 'meta_description',
                ]);
        });

        if (! $cause) {
            return response()->json(['success' => false, 'message' => 'Resource not found'], 404);
        }

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $cause]);
    }

    /**
     * GET /api/v1/events — upcoming published events (listing page).
     */
    public function events(): JsonResponse
    {
        $events = Cache::remember(PublicCache::key('api:events'), 300, fn () => $this->upcomingEvents(12));

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $events]);
    }

    /**
     * GET /api/v1/events/{slug} — published event, big view ke liye.
     */
    public function eventShow(string $slug): JsonResponse
    {
        $event = Cache::remember(PublicCache::key("api:events:{$slug}"), 300, fn () => Event::query()
            ->where('slug', $slug)
            ->where('status', 'published')
            ->first());

        if (! $event) {
            return response()->json(['success' => false, 'message' => 'Resource not found'], 404);
        }

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $event]);
    }

    /**
     * GET /api/v1/blog — published posts (listing page).
     */
    public function blog(): JsonResponse
    {
        $posts = Cache::remember(PublicCache::key('api:blog'), 300, fn () => $this->blogRows(60));

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $posts]);
    }

    /**
     * GET /api/v1/blog/{slug} — published post, big view (article) ke liye.
     */
    public function blogShow(string $slug): JsonResponse
    {
        $post = Cache::remember(PublicCache::key("api:blog:{$slug}"), 300, fn () => BlogPost::query()
            ->where('slug', $slug)
            ->where('status', 'published')
            ->with(['author:id,name', 'category:id,name,slug'])
            ->first());

        if (! $post) {
            return response()->json(['success' => false, 'message' => 'Resource not found'], 404);
        }

        return response()->json(['success' => true, 'message' => 'Success', 'data' => $post]);
    }

    /**
     * POST /api/v1/contact
     */
    public function contact(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'subject' => ['nullable', 'string', 'max:200'],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $message = ContactMessage::create($validated);

        // Super-admin ko database notification (dashboard bell) — kisne form
        // bhara, kab, kis subject se, sab dikhega.
        try {
            $preview = mb_substr(preg_replace('/\s+/', ' ', $validated['message']), 0, 120);
            $admins = \App\Models\User::whereHas('role', fn ($q) => $q->where('slug', 'super-admin'))->get();
            foreach ($admins as $admin) {
                $admin->notify(new \App\Notifications\NewContactMessageReceived(
                    $message->id,
                    $validated['name'],
                    $validated['email'],
                    $validated['phone'] ?? null,
                    $validated['subject'] ?? null,
                    $preview,
                ));
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Contact notification failed', ['error' => $e->getMessage()]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Message received. Our team will get back to you within one working day.',
            'data' => ['id' => $message->id],
        ], 201);
    }

    /**
     * POST /api/v1/newsletter — duplicates are idempotent, not errors.
     */
    public function newsletter(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ]);

        NewsletterSubscriber::updateOrCreate(
            ['email' => strtolower($validated['email'])],
            [
                'status' => NewsletterSubscriber::STATUS_SUBSCRIBED,
                'subscribed_at' => now(),
                'unsubscribed_at' => null,
            ]
        );

        return response()->json(['success' => true, 'message' => 'Subscribed successfully.'], 201);
    }

    /** ------------------------------------------------------------------ *
     * Private helpers — homepage/list payloads
     * ------------------------------------------------------------------ */

    /**
     * Active causes + published-campaign progress (goal/raised) —
     * card ke progress bar ke liye.
     */
    private function causeRows(
        ?int $limit = null,
        array $columns = ['id', 'title', 'slug', 'short_description', 'image', 'icon'],
    ): Collection {
        $q = Cause::query()
            ->where('status', 'active')
            ->orderBy('sort_order')
            ->withSum(['campaigns as goal_sum' => fn (Builder $w) => $w->where('status', 'published')], 'goal_amount')
            ->withSum(['campaigns as raised_sum' => fn (Builder $w) => $w->where('status', 'published')], 'raised_amount');

        if ($limit !== null) {
            $q->limit($limit);
        }

        return $q->get($columns)->map(fn (Cause $c) => [
            ...$c->only($columns),
            'goal' => (float) ($c->goal_sum ?? 0),
            'raised' => (float) ($c->raised_sum ?? 0),
        ]);
    }

    /** Published + upcoming events (home card / listing). */
    private function upcomingEvents(int $limit): Collection
    {
        return Event::query()
            ->where('status', 'published')
            ->where('start_at', '>=', now())
            ->orderBy('start_at')
            ->limit($limit)
            ->get(['id', 'title', 'slug', 'image', 'badge', 'venue', 'address', 'start_at', 'end_at', 'registration_required']);
    }

    /** Published posts with author + category (home card / listing). */
    private function blogRows(int $limit): Collection
    {
        return BlogPost::query()
            ->where('status', 'published')
            ->with(['author:id,name', 'category:id,name,slug'])
            ->orderByDesc('published_at')
            ->limit($limit)
            ->get(['id', 'title', 'slug', 'excerpt', 'cover_image', 'published_at', 'author_id', 'category_id']);
    }

    /**
     * Settings key-value map: output-key => setting-key.
     * Row na mile to null — frontend fallback content dikhata hai.
     */
    private function settingsMap(array $pairs): array
    {
        $values = Setting::whereIn('key', array_values($pairs))->pluck('value', 'key');

        $out = [];
        foreach ($pairs as $outKey => $settingKey) {
            $out[$outKey] = $values->get($settingKey);
        }

        return $out;
    }

    /** home.partners — JSON string (settings) se string[]. */
    private function partners(): array
    {
        return $this->jsonList('home.partners');
    }

    /** Kisi bhi JSON-array setting ko string[] me badlo. Row missing/invalid -> []. */
    private function jsonList(string $key): array
    {
        $json = Setting::where('key', $key)->value('value');
        $decoded = is_string($json) ? json_decode($json, true) : null;

        return is_array($decoded) ? array_values(array_filter($decoded, 'is_string')) : [];
    }
}

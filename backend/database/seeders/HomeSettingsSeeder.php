<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

/**
 * Site copy ke default settings (site + home groups) — hero, about, donate,
 * partners, contact info + inner pages (page.*) + hero carousel (hero.images).
 * Admin → Site Content se edit hote hain.
 * firstOrCreate: existing values (ya admin edits) overwrite NAHI hote.
 */
class HomeSettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            'site' => [
                'site.name' => 'Raghuvar Foundation',
                'site.phone' => '+91 98765 43210',
                'site.email' => 'info@raghuvarfoundation.org',
                'site.address' => 'Your address line, City, State - 000000',
            ],
            'home' => [
                'hero.eyebrow' => 'Give them a chance.',
                'hero.title' => 'Give The Child The Gift Of Education.',
                'hero.cta_label' => 'Join Our Team',
                'hero.cta_href' => '#volunteers',
                'hero.image' => null,
                'about.eyebrow' => 'Welcome To Raghuvar',
                'about.title' => "You're the Hope of Others.",
                'about.text' => 'Raghuvar Foundation works with families and communities to make sure every child has food on the table, a school to go to and someone who believes in them. Every rupee you give goes directly into programs on the ground, and every volunteer hour multiplies that impact.',
                'about.cta_label' => 'Discover More',
                'about.image' => null,
                'donate.title' => 'Your donation means a lot to them. Donate what you can.',
                'donate.cta_label' => 'Donate Now',
            ],
            // Inner pages — Site Content ke About / Events / Blog tabs
            'about' => [
                'page.about.eyebrow' => 'Who We Are',
                'page.about.title' => 'About Raghuvar Foundation',
                'page.about.pillar1_title' => 'Our Mission',
                'page.about.pillar1_text' => 'To reach every family that is one meal, one fee or one illness away from losing hope — and to stand with them until the crisis passes.',
                'page.about.pillar2_title' => 'Our Vision',
                'page.about.pillar2_text' => "An India where a child's future is decided by their dreams, not by their bank balance, and where elders live their last years with dignity.",
                'page.about.pillar3_title' => 'Our Values',
                'page.about.pillar3_text' => 'Radical transparency, local leadership and respectful service. We publish our accounts, and communities decide what we build first.',
            ],
            'events' => [
                'page.events.eyebrow' => "Let's Help Together",
                'page.events.title' => 'Our Upcoming Events',
                'page.events.cta_title' => 'Want to host a drive with us?',
                'page.events.cta_text' => 'Schools, offices and colony groups can partner with Raghuvar for food, book or cloth drives. Tell us your idea and we will plan it with you.',
                'page.events.cta_primary_label' => 'Partner With Us',
                'page.events.cta_primary_href' => '/contact',
                'page.events.cta_secondary_label' => 'Donate Instead',
                'page.events.cta_secondary_href' => '/donations',
            ],
            'blog' => [
                'page.blog.eyebrow' => 'Our Blog',
                'page.blog.title' => 'News, Stories & Impact',
                'page.blog.cta_title' => 'Stories are better when you are in one.',
                'page.blog.cta_text' => 'Read enough? Come see the work on the ground — volunteer a Saturday, or start giving monthly and watch the impact grow.',
                'page.blog.cta_primary_label' => 'Become a Volunteer',
                'page.blog.cta_primary_href' => '/contact',
                'page.blog.cta_secondary_label' => 'Start Donating',
                'page.blog.cta_secondary_href' => '/donations',
            ],
        ];

        foreach ($settings as $group => $rows) {
            foreach ($rows as $key => $value) {
                Setting::firstOrCreate(['key' => $key], [
                    'value' => $value,
                    'type' => 'text',
                    'group' => $group,
                ]);
            }
        }

        // Partners — JSON array (type: json), one string per partner
        Setting::firstOrCreate(
            ['key' => 'home.partners'],
            [
                'value' => json_encode([
                    'Partner One', 'Partner Two', 'Partner Three', 'Partner Four', 'Partner Five',
                ]),
                'type' => 'json',
                'group' => 'home',
            ],
        );

        // Hero carousel slides — JSON array of image URLs (pehli image = hero fallback)
        Setting::firstOrCreate(
            ['key' => 'hero.images'],
            [
                'value' => json_encode([]),
                'type' => 'json',
                'group' => 'home',
            ],
        );
    }
}

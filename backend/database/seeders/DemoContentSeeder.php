<?php

namespace Database\Seeders;

use App\Models\BlogPost;
use App\Models\Event;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Demo content — 3 upcoming events + 3 published blog posts.
 * Idempotent (updateOrCreate), isliye existing data safe rehta hai.
 * Alag se bhi chal sakte hain: php artisan db:seed --class=DemoContentSeeder
 */
class DemoContentSeeder extends Seeder
{
    public function run(): void
    {
        // --------------------------------------------------------------
        // Events — published + upcoming (homepage /events sections)
        // --------------------------------------------------------------
        $events = [
            ['Solves For Where Poor Children', 'help-children', 'Education', 12, 10, 0, 'Pune, Maharashtra', 'Community Hall, Baner Road',
                'A full-day drive with teachers and volunteers — school kits, books and enrolment help for children who dropped out.'],
            ['Solve the Water Problem of World', 'water-crisis', 'Water', 25, 9, 0, 'Nashik, Maharashtra', 'Riverfront Ghat, Gangapur Road',
                'Clean-up and filter installation drive at the village ghats, followed by a hygiene workshop for families.'],
            ['Give Old Clothes on Their Happiness', 'clothes-drive', 'Care', 42, 11, 0, 'Mumbai, Maharashtra', 'Community Centre, Andheri West',
                'Collect, sort and distribute warm clothes before winter. Drop your donation at the centre or volunteer with sorting.'],
        ];

        foreach ($events as [$title, $slug, $badge, $days, $hour, $minute, $venue, $address, $description]) {
            $start = now()->addDays($days)->setTime($hour, $minute);

            Event::updateOrCreate(['slug' => $slug], [
                'title' => $title,
                'badge' => $badge,
                'venue' => $venue,
                'address' => $address,
                'start_at' => $start,
                'end_at' => $start->copy()->addHours(3),
                'description' => $description."\n\nThis is demo content — replace it from Admin → Events.",
                'registration_required' => true,
                'status' => 'published',
            ]);
        }

        // --------------------------------------------------------------
        // Blog posts — published (homepage /blog sections)
        // --------------------------------------------------------------
        $author = User::where('email', 'superadmin@raghuvar.test')->first();
        $posts = [
            ['Your donation gives them a warm hug.', 'your-donation', 30,
                'A small gift becomes a blanket in winter, a hot meal after a long day and a school kit in June.',
                "Every donation we receive is tracked against a program, so you always know exactly where your money went.\n\nLast quarter, 88 paise of every rupee reached classrooms, kitchens and shelters — the rest kept the lights on and the audits running.\n\nThis is demo content — replace it from Admin → Blog."],
            ['They deserve proper education, just like you.', 'education-deserve', 20,
                'Books, uniforms, fees and a teacher who shows up — that is all it takes to keep a child in class.',
                "We work with village schools, teachers and parents to keep children enrolled from the first alphabet to graduation day.\n\nA child who can read can write their own future — and lift a whole family with it.\n\nThis is demo content — replace it from Admin → Blog."],
            ['Help make their dreams come true.', 'help-make', 10,
                'Volunteer an hour, give a month, or sponsor a year — every form of help multiplies.',
                "Dreams are cheap to keep alive: a mentor, a meal and someone who believes in you.\n\nJoin a Saturday drive, start a monthly gift, or simply share this page — all of it counts.\n\nThis is demo content — replace it from Admin → Blog."],
        ];

        foreach ($posts as [$title, $slug, $daysAgo, $excerpt, $content]) {
            BlogPost::updateOrCreate(['slug' => $slug], [
                'title' => $title,
                'excerpt' => $excerpt,
                'content' => $content,
                'status' => 'published',
                'published_at' => now()->subDays($daysAgo)->setTime(9, 0),
                'author_id' => $author?->id,
            ]);
        }
    }
}

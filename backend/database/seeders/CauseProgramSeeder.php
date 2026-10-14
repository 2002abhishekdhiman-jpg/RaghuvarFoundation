<?php

namespace Database\Seeders;

use App\Models\Cause;
use Illuminate\Database\Seeder;

/**
 * 6 causes (/causes/[slug] program pages) ka rich content — nav dropdown label,
 * eyebrow, accent, page title, intro, points (cards) aur stats (counters).
 * Sirf tab lagta hai jab cause ka nav_label abhi null ho (yaani admin ne
 * customize nahi kiya) — admin edits kabhi overwrite nahi hote.
 */
class CauseProgramSeeder extends Seeder
{
    public function run(): void
    {
        $programs = [
            'education' => [
                'nav_label' => 'Education',
                'eyebrow' => 'School & Learning',
                'accent' => 'brand',
                'page_title' => 'Give Every Child the Gift of Education.',
                'intro' => 'A child who can read can write their own future. We work with village schools, teachers and parents to keep children in class — from the first alphabet to graduation day.',
                'points' => [
                    ['title' => 'Books, Bags & Uniforms', 'text' => 'Every enrolled child gets a complete school kit so nothing stands between them and the classroom.'],
                    ['title' => 'Fee & Exam Support', 'text' => 'We cover school fees, exam charges and transport for families who cannot afford them.'],
                    ['title' => 'Digital Classrooms', 'text' => 'Refurbished labs, projectors and solar-powered tablets bring interactive learning to remote villages.'],
                    ['title' => 'Scholarships & Mentoring', 'text' => 'Top students receive college scholarships and a mentor who guides them through every next step.'],
                ],
                'stats' => [
                    ['label' => 'Children Supported', 'value' => 2400, 'suffix' => ''],
                    ['label' => 'Village Schools', 'value' => 35, 'suffix' => ''],
                    ['label' => 'Years in Education', 'value' => 12, 'suffix' => ''],
                ],
            ],
            'old-age-home' => [
                'nav_label' => 'Old Age Home',
                'eyebrow' => 'Care for Elders',
                'accent' => 'teal',
                'page_title' => 'A Warm Home and Dignity for Our Elders.',
                'intro' => 'They spent their lives building ours. Our old age home gives abandoned and lonely elders a safe room, hot meals, medicine and the company they deserve.',
                'points' => [
                    ['title' => 'Safe, Comfortable Shelter', 'text' => 'Clean rooms, round-the-clock security and a wheelchair-friendly campus for every resident.'],
                    ['title' => 'Meals & Daily Medicine', 'text' => 'Nutritious home-cooked food three times a day with scheduled check-ups and free medicine.'],
                    ['title' => 'Companionship & Activities', 'text' => 'Yoga, bhajan, gardening and festival celebrations keep every day warm and social.'],
                    ['title' => 'Medical Camps', 'text' => 'Monthly camps with visiting doctors for eye, heart, diabetes and physiotherapy care.'],
                ],
                'stats' => [
                    ['label' => 'Elders Housed', 'value' => 140, 'suffix' => ''],
                    ['label' => 'Meals Served / Year', 'value' => 150000, 'suffix' => ''],
                    ['label' => 'Medical Camps', 'value' => 48, 'suffix' => ''],
                ],
            ],
            'orphanage' => [
                'nav_label' => 'Orphanage',
                'eyebrow' => 'Shelter & Love',
                'accent' => 'rose',
                'page_title' => 'A Family for Every Orphaned Child.',
                'intro' => 'No child should grow up without a hand to hold. Our residential home gives orphaned children a family, an education and a childhood they can look back on with a smile.',
                'points' => [
                    ['title' => 'Loving Residential Care', 'text' => 'Family-style dormitories, house parents and a routine that feels like home, not an institution.'],
                    ['title' => 'Nutrition & Health', 'text' => 'Balanced meals, regular growth monitoring and immediate medical support when a child falls sick.'],
                    ['title' => 'Counselling & Skill Building', 'text' => 'Trusted counsellors help children heal, while art, sport and vocational classes build confidence.'],
                    ['title' => 'Education & Career Support', 'text' => 'From school admission to college and job placement, we stay with them until they stand on their own feet.'],
                ],
                'stats' => [
                    ['label' => 'Children in Care', 'value' => 220, 'suffix' => ''],
                    ['label' => 'Reunited / Adopted', 'value' => 65, 'suffix' => ''],
                    ['label' => 'Volunteer Hours', 'value' => 9800, 'suffix' => ''],
                ],
            ],
            'food' => [
                'nav_label' => 'Food',
                'eyebrow' => 'Hunger Relief',
                'accent' => 'brand',
                'page_title' => 'No One Should Go to Bed Hungry.',
                'intro' => 'Hunger is the easiest problem to solve — it only takes a meal. Our kitchens, ration kits and food drives put hot food in the hands of families who need it most.',
                'points' => [
                    ['title' => 'Community Kitchens', 'text' => 'Fresh, hot meals served every evening to daily wage workers, homeless families and street children.'],
                    ['title' => 'Mid-Day Meals in Schools', 'text' => 'Nutritious lunches that bring children back to class and keep them focused through the day.'],
                    ['title' => 'Ration Kits for Families', 'text' => "A month's worth of staples — rice, dal, oil and spices — delivered to vulnerable households."],
                    ['title' => 'Festival & Disaster Drives', 'text' => 'Fast response kitchens during floods, heatwaves and festivals so no one is left waiting.'],
                ],
                'stats' => [
                    ['label' => 'Meals Served', 'value' => 1200000, 'suffix' => ''],
                    ['label' => 'Families Fed Weekly', 'value' => 900, 'suffix' => ''],
                    ['label' => 'City Kitchens', 'value' => 8, 'suffix' => ''],
                ],
            ],
            'donation' => [
                'nav_label' => 'Donation',
                'eyebrow' => 'Give With Confidence',
                'accent' => 'teal',
                'page_title' => "Your Donation Becomes Someone's Tomorrow.",
                'intro' => 'Donating to Raghuvar is simple, secure and completely transparent. Here is exactly where your money goes — and how it comes back to you as proof of impact.',
                'points' => [
                    ['title' => '100% Transparent Usage', 'text' => 'Every rupee is tracked against a program, and quarterly reports show exactly how it was spent.'],
                    ['title' => 'Tax Exemption (80G)', 'text' => 'All Indian donations receive an 80G certificate so your generosity also reduces your tax bill.'],
                    ['title' => 'Give Once or Monthly', 'text' => 'One-time gifts fund emergencies; monthly giving keeps our kitchens, classrooms and shelters running.'],
                    ['title' => 'Corporate & In-Kind Giving', 'text' => 'Match-giving, sponsorship and material donations — our team will structure it with you.'],
                ],
                'stats' => [
                    ['label' => 'Donors Trust Us', 'value' => 8500, 'suffix' => ''],
                    ['label' => 'Goes to Programs', 'value' => 88, 'suffix' => '%'],
                    ['label' => 'Years of Audits', 'value' => 12, 'suffix' => ''],
                ],
            ],
            'gaushala' => [
                'nav_label' => 'Gaushala',
                'eyebrow' => 'Cow Care & Seva',
                'accent' => 'forest',
                'page_title' => 'Shelter and Care for Our Gentle Cows.',
                'intro' => 'Rescued, injured and abandoned cows deserve a peaceful home. Our gaushala feeds, shelters and treats them — and lets you seva a cow for a month.',
                'points' => [
                    ['title' => 'Rescue & Safe Shelter', 'text' => 'Stray and injured cows are rescued from roads and highways and brought to a safe, fenced shelter.'],
                    ['title' => 'Fodder & Veterinary Care', 'text' => 'Fresh fodder daily, regular check-ups, vaccinations and surgery for animals that need it.'],
                    ['title' => 'Seva & Adoption Program', 'text' => 'Adopt a cow, name her and receive monthly photo updates — or sponsor fodder for the whole shed.'],
                    ['title' => 'Gobar-Gas & Organic Manure', 'text' => 'Waste becomes clean cooking gas and compost for farmers, making the gaushala self-sustaining.'],
                ],
                'stats' => [
                    ['label' => 'Cows Sheltered', 'value' => 320, 'suffix' => ''],
                    ['label' => 'Kg Fodder / Day', 'value' => 1800, 'suffix' => ''],
                    ['label' => 'Farmers Supplied', 'value' => 140, 'suffix' => ''],
                ],
            ],
        ];

        foreach ($programs as $slug => $p) {
            $cause = Cause::firstWhere('slug', $slug);
            if (! $cause || $cause->nav_label !== null) {
                continue; // cause missing ya admin ne pehle se customize kar rakha
            }

            $cause->forceFill([
                'nav_label' => $p['nav_label'],
                'eyebrow' => $p['eyebrow'],
                'accent' => $p['accent'],
                'points' => $p['points'],
                'stats' => $p['stats'],
                'meta_title' => $cause->meta_title ?? $p['page_title'],
                'description' => $cause->description ?? $p['intro'],
            ])->save();
        }
    }
}

<?php

namespace Database\Seeders;

use App\Models\Branch;
use App\Models\Cause;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Permission catalogue (module.action).
     */
    public const PERMISSIONS = [
        'dashboard.view',
        'users.view', 'users.create', 'users.update', 'users.delete',
        'admins.view', 'admins.create', 'admins.update', 'admins.delete',
        'roles.view', 'roles.create', 'roles.update', 'roles.delete',
        'permissions.view', 'permissions.create', 'permissions.update',
        'branches.view', 'branches.create', 'branches.update', 'branches.delete',
        'causes.view', 'causes.create', 'causes.update', 'causes.delete',
        'campaigns.view', 'campaigns.create', 'campaigns.update', 'campaigns.delete', 'campaigns.publish',
        'donations.view', 'donations.export', 'donations.refund',
        'transactions.view',
        'volunteers.view', 'volunteers.create', 'volunteers.update', 'volunteers.delete', 'volunteers.approve',
        'fundraisers.view', 'fundraisers.create', 'fundraisers.update', 'fundraisers.delete', 'fundraisers.approve',
        'beneficiaries.view', 'beneficiaries.create', 'beneficiaries.update', 'beneficiaries.delete',
        'support_requests.view', 'support_requests.create', 'support_requests.update', 'support_requests.delete',
        'stories.view', 'stories.create', 'stories.update', 'stories.delete', 'stories.publish',
        'gallery.view', 'gallery.upload', 'gallery.update', 'gallery.delete',
        'events.view', 'events.create', 'events.update', 'events.delete', 'events.publish',
        'blog.view', 'blog.create', 'blog.update', 'blog.delete', 'blog.publish',
        'team.view', 'team.create', 'team.update', 'team.delete',
        'testimonials.view', 'testimonials.create', 'testimonials.update', 'testimonials.delete',
        'faqs.view', 'faqs.create', 'faqs.update', 'faqs.delete',
        'documents.view', 'documents.upload', 'documents.update', 'documents.delete',
        'reports.view', 'reports.export',
        'settings.view', 'settings.update',
        'activity_logs.view',
        'media.view', 'media.upload', 'media.update', 'media.delete',
    ];

    /**
     * DEVELOPMENT DEMO DATA ONLY — clearly labelled, not real NGO statistics.
     */
    public function run(): void
    {
        // --------------------------------------------------------------
        // Roles + permissions
        // --------------------------------------------------------------
        $superAdmin = Role::updateOrCreate(['slug' => 'super-admin'], [
            'name' => 'Super Admin',
            'description' => 'Complete system access',
            'is_system' => true,
            'permission_slugs' => ['*'],
        ]);

        $adminRole = Role::updateOrCreate(['slug' => 'admin'], [
            'name' => 'Admin',
            'description' => 'Permission-based access',
            'is_system' => true,
            'permission_slugs' => array_values(array_filter(self::PERMISSIONS, function ($p) {
                // Admin: everything except admin management, RBAC settings,
                // platform settings and audit logs.
                return ! str_starts_with($p, 'admins.')
                    && ! str_starts_with($p, 'roles.')
                    && ! str_starts_with($p, 'permissions.')
                    && ! str_starts_with($p, 'settings.')
                    && ! str_starts_with($p, 'activity_logs.');
            })),
        ]);

        $staffRole = Role::updateOrCreate(['slug' => 'staff'], [
            'name' => 'Staff',
            'description' => 'Operational access',
            'is_system' => true,
            'permission_slugs' => array_values(array_filter(self::PERMISSIONS, function ($p) {
                return str_starts_with($p, 'dashboard.view')
                    || str_starts_with($p, 'causes.view')
                    || str_starts_with($p, 'campaigns.view')
                    || str_starts_with($p, 'volunteers.')
                    || str_starts_with($p, 'support_requests.');
            })),
        ]);

        $memberRole = Role::updateOrCreate(['slug' => 'member'], [
            'name' => 'Member',
            'description' => 'Public member account',
            'is_system' => true,
            'permission_slugs' => [],
        ]);

        // --------------------------------------------------------------
        // Branches (demo)
        // --------------------------------------------------------------
        $meerut = Branch::updateOrCreate(['code' => 'BR01'], [
            'name' => 'Meerut (Demo)', 'city' => 'Meerut', 'state' => 'Uttar Pradesh',
            'address' => 'Demo branch address', 'status' => 'active',
        ]);
        $delhi = Branch::updateOrCreate(['code' => 'BR02'], [
            'name' => 'Delhi (Demo)', 'city' => 'Delhi', 'state' => 'Delhi',
            'address' => 'Demo branch address', 'status' => 'active',
        ]);

        // --------------------------------------------------------------
        // Users
        // --------------------------------------------------------------
        User::updateOrCreate(['email' => 'superadmin@raghuvar.test'], [
            'name' => 'Super Admin (Demo)',
            'phone' => '9000000001',
            'password' => Hash::make('SuperAdmin@123'), // dev-only, change immediately
            'role_id' => $superAdmin->id,
            'branch_id' => $meerut->id,
            'data_scope' => User::SCOPE_GLOBAL,
            'status' => User::STATUS_ACTIVE,
            'email_verified_at' => now(),
        ]);

        User::updateOrCreate(['email' => 'rahul@raghuvar.test'], [
            'name' => 'Rahul Sharma (Demo)',
            'phone' => '9000000002',
            'password' => 'Admin@12345', // hashed cast
            'role_id' => $adminRole->id,
            'branch_id' => $meerut->id,
            'data_scope' => User::SCOPE_OWN_BRANCH,
            'status' => User::STATUS_ACTIVE,
            'email_verified_at' => now(),
        ]);

        User::updateOrCreate(['email' => 'priya@raghuvar.test'], [
            'name' => 'Priya Verma (Demo)',
            'phone' => '9000000003',
            'password' => Hash::make('Staff@12345'),
            'role_id' => $staffRole->id,
            'branch_id' => $delhi->id,
            'data_scope' => User::SCOPE_OWN_BRANCH,
            'status' => User::STATUS_ACTIVE,
            'email_verified_at' => now(),
        ]);

        // --------------------------------------------------------------
        // Causes (matches frontend /causes/[slug] routes)
        // --------------------------------------------------------------
        $causes = [
            ['Education', 'education', 'School & Learning'],
            ['Old Age Home', 'old-age-home', 'Care for Elders'],
            ['Orphanage', 'orphanage', 'Shelter & Love'],
            ['Food', 'food', 'Hunger Relief'],
            ['Donation', 'donation', 'Give With Confidence'],
            ['Gaushala', 'gaushala', 'Cow Care & Seva'],
        ];

        foreach ($causes as [$title, $slug, $eyebrow]) {
            Cause::updateOrCreate(['slug' => $slug], [
                'title' => $title,
                'short_description' => "{$eyebrow} program",
                'status' => 'active',
                'sort_order' => 0,
            ]);
        }

        // Program pages ka rich content (nav label, points, stats) — sirf untouched causes par
        $this->call(CauseProgramSeeder::class);

        // Site copy ke default settings (hero, about, donate, contact, partners)
        $this->call(HomeSettingsSeeder::class);

        // Demo events + blog posts (site ke Events/News sections ke liye)
        $this->call(DemoContentSeeder::class);

        // Demo impact statistics — placeholder values, NOT real NGO data.
        $this->call(ImpactStatsSeeder::class);
    }
}

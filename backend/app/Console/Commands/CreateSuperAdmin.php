<?php

namespace App\Console\Commands;

use App\Models\Role;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class CreateSuperAdmin extends Command
{
    protected $signature = 'app:create-super-admin
                            {--name= : Super Admin full name}
                            {--email= : Super Admin email}
                            {--password= : Super Admin password (interactive if omitted)}';

    protected $description = 'Create the initial Super Admin account (hashed password, never hardcoded)';

    public function handle(): int
    {
        $name = $this->option('name') ?: $this->ask('Super Admin name');
        $email = $this->option('email') ?: $this->ask('Super Admin email');

        $password = $this->option('password');
        if (! $password) {
            $password = $this->secret('Super Admin password (min 10 chars, hidden)');
            $confirm = $this->secret('Confirm password');
            if ($password !== $confirm) {
                $this->error('Passwords do not match.');
                return self::FAILURE;
            }
        }

        $validator = Validator::make(
            ['name' => $name, 'email' => $email, 'password' => $password],
            [
                'name' => ['required', 'string', 'max:150'],
                'email' => ['required', 'email', 'max:255'],
                'password' => ['required', 'string', 'min:10'],
            ]
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }
            return self::FAILURE;
        }

        $role = Role::where('slug', 'super-admin')->first();
        if (! $role) {
            $this->error('Roles not found. Run php artisan db:seed first.');
            return self::FAILURE;
        }

        $user = User::updateOrCreate(
            ['email' => strtolower($email)],
            [
                'name' => $name,
                'password' => Hash::make($password),
                'role_id' => $role->id,
                'data_scope' => User::SCOPE_GLOBAL,
                'status' => User::STATUS_ACTIVE,
                'email_verified_at' => now(),
            ]
        );

        $this->info("Super Admin ready: {$user->email}");
        $this->warn('Keep this password safe — it is not stored in plaintext anywhere.');

        return self::SUCCESS;
    }
}

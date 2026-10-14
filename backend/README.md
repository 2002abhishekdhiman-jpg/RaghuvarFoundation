# Raghuvar Foundation — Backend (Laravel 11 + MySQL)

REST API for the Raghuvar Foundation NGO platform. Next.js frontend **never**
connects to MySQL directly — all data flows through this API.

## Setup (first time)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate

# Create the MySQL database (or use your own credentials in .env)
mysql -u root -e "CREATE DATABASE IF NOT EXISTS raghuvar_foundation CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

php artisan migrate
php artisan db:seed                      # roles, permissions, demo branches/causes

php artisan app:create-super-admin       # interactive, hashed password
php artisan serve --port=8000
```

API base URL: `http://localhost:8000/api/v1`

## Demo accounts (development only)

| Role | Email | Password |
|---|---|---|
| Super Admin | superadmin@raghuvar.test | SuperAdmin@123 |
| Admin | rahul@raghuvar.test | Admin@12345 |
| Staff | priya@raghuvar.test | Staff@12345 |

> Demo data only. Run `app:create-super-admin` for the real production account.

## Structure

```
app/
├── Console/Commands/CreateSuperAdmin.php
├── Http/
│   ├── Controllers/Api/{Auth,Public,Admin}/
│   ├── Middleware/EnsureUserHasPermission.php
│   └── Requests/
├── Models/          (21 models)
└── Services/ActivityLogger.php
database/
├── migrations/      (roles, branches, users, media, beneficiaries, content,
│                     donations, transactions, recurring, volunteers,
│                     fundraisers, support_requests, platform, cache/sessions)
└── seeders/DatabaseSeeder.php
tests/Feature/AuthAndRbacTest.php
```

## API endpoints (implemented in this foundation)

**Public**
- `GET  /api/v1/home` — homepage aggregation (cached)
- `GET  /api/v1/causes` · `GET /api/v1/causes/{slug}`
- `POST /api/v1/contact` · `POST /api/v1/newsletter`

**Auth**
- `POST /api/v1/auth/login` (throttled 6/min)
- `POST /api/v1/auth/forgot-password` · `POST /api/v1/auth/reset-password`
- `GET  /api/v1/auth/me` · `POST /api/v1/auth/logout` (sanctum)

**Admin**
- `GET  /api/v1/admin/dashboard` — permission-aware statistics
- `GET|POST /api/v1/admin/admins`, `GET|PUT|PATCH|DELETE /api/v1/admin/admins/{id}`
- `PATCH /api/v1/admin/admins/{id}/disable|enable`, `POST /api/v1/admin/admins/{id}/reset-password`

## Security implemented

- Laravel Sanctum (SPA cookie + token), throttled login, session regeneration
- Permission middleware (`permission:`) — enforced server-side, per route
- Data scopes: GLOBAL / OWN_BRANCH / ASSIGNED_RECORDS / OWN_RECORDS
- Disabled accounts blocked at login + middleware; tokens revoked on disable/reset
- Self-protection: cannot disable/delete own account; Super Admin protected
- Financial rule: no permanent delete of transactions (refunds/void only, later phase)
- Activity logging on every admin/auth action (user, action, module, IP, UA)
- Beneficiary PII hidden from serialization; support requests are private

## Tests

```bash
php artisan test
```

Covers: disabled login block, non-admin rejection, 403 without permission,
self-disable prevention, Super Admin access, permission-aware dashboard,
401 unauthenticated, public causes endpoint.

## Remaining (next phases)

- Full CRUD controllers for all CMS modules (causes/campaigns/events/blog/…)
- Razorpay service + webhook (PaymentGatewayInterface ready)
- Receipts + queued emails + notifications
- Media upload service (local → S3), reports/exports, settings API
- Redis cache/queue driver swap, 2FA

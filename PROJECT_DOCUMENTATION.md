# 📋 Raghuvar Foundation — Complete Project Documentation

> **NGO Management Platform** — Public website + Full-featured Admin Panel + Online Donation System (Razorpay)
>
> Last updated: October 2026

---

## 🗂️ Table of Contents

1. [Project Overview](#-project-overview)
2. [Tech Stack](#-tech-stack)
3. [Architecture & Data Flow](#-architecture--data-flow)
4. [Public Website Features](#-public-website-features)
5. [Admin Panel Features](#-admin-panel-features)
6. [Authentication & RBAC (Roles & Permissions)](#-authentication--rbac)
7. [Donation & Payment System (Razorpay)](#-donation--payment-system-razorpay)
8. [Notification System](#-notification-system)
9. [Caching & Performance Optimizations](#-caching--performance-optimizations)
10. [Database Design](#-database-design)
11. [Security Features](#-security-features)
12. [Testing](#-testing)
13. [Project Structure](#-project-structure)
14. [Setup & Run Commands](#-setup--run-commands)

---

## 🎯 Project Overview

**Raghuvar Foundation** ek NGO (non-profit) ka complete management platform hai, jisme **do hisse** hain:

| Part | Kya hai | Kitne pages/modules |
|---|---|---|
| **Public Website** | Donors/visitors ke liye — causes, events, blog, gallery, donations | 12+ routes |
| **Admin Panel** | NGO staff ke liye — content management, donations tracking, RBAC, reports | 30+ modules |

Dono parts ek hi **Next.js app** mein hain, aur backend ek alag **Laravel API** hai.

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Use |
|---|---|---|
| **Next.js** (App Router) | 16.3.6 | Full-stack React framework — SSR, routing, middleware |
| **React** | 19.3.0 | UI library |
| **TypeScript** | 5.9.3 | Type-safe code (poora project typed hai) |
| **Tailwind CSS** | v4.3.3 | Styling (PostCSS plugin ke saath, custom theme tokens: `brand`, `cream`, `forest`, `ink`, `danger` etc.) |
| **TanStack Query (React Query)** | v5.104 | Admin data fetching, caching, mutations, `keepPreviousData`, localStorage **persistence** (`query-sync-storage-persister` + `persist-client`) |
| **Framer Motion** | 13.4.5 | Animations — page transitions, scroll reveals, modals, `MotionConfig reducedMotion="user"` accessibility |
| **GSAP + ScrollTrigger** | 3.15 | Advanced scroll animations (custom `useGsap` hook) |
| **Recharts** | 3.10 | Admin dashboard graphs (donation trends) |
| **Radix UI Slot** | — | Button composition (`class-variance-authority` + `clsx` + `tailwind-merge` ke saath) |
| **class-variance-authority, clsx, tailwind-merge** | — | Component variant utilities |

### Backend
| Technology | Version | Use |
|---|---|---|
| **PHP** | ^8.2 | Language |
| **Laravel** | ^11.0 | API framework |
| **Laravel Sanctum** | ^4.0 | Authentication (SPA cookie + API token, dual mode) |
| **MySQL** | production DB | Database (SQLite dev/testing ke liye bhi supported) |
| **Razorpay REST API** | — | Payment gateway (PHP SDK ke bina — direct REST + HMAC signature verification, kam dependency) |
| **Laravel Tinker, Pint, Sail, PHPUnit 11, Faker, Mockery** | dev | Dev tooling |

---

## 🏗️ Architecture & Data Flow

```
Browser (Next.js + React)
    │
    ├── Public site → Server Components → apiClient (fetch, revalidate/tags)
    │                                         │
    └── Admin panel → TanStack Query hooks → services layer → apiClient
                                                              │
                                                              ▼
                                              Laravel API (http://…:8000/api/v1)
                                                              │
                                              MySQL + Cache + Sessions
```

**Key architectural rules (code mein enforce kiye gaye hain):**

- **Single API entry point**: `lib/api-client.ts` — *component → hook → service → apiClient → Laravel*. Next.js kabhi direct MySQL touch nahi karta.
- **Standard response envelope**: har response `{ success, message, data }` shape mein + paginated lists ke liye `meta` (current_page, last_page, per_page, total).
- **Frontend permission mirror**: `lib/permissions.ts` backend `DatabaseSeeder::PERMISSIONS` ka exact frontend copy — dono ek hi catalogue se sync.
- **Content fallback**: `lib/content.ts` Laravel public API se content laata hai, backend down ho ya build-time par **static fallback** content dikhta hai — site kabhi dead nahi hoti.
- **Typed backend contracts**: `lib/types/backend.ts` mein saare API response types (`ApiCause`, `ApiEvent`, `ApiBlogPost`, `CrudRow` etc.).

---

## 🌐 Public Website Features

### Pages (App Router — `(site)` group)
| Route | Kya hai |
|---|---|
| `/` | Home — hero, about, causes, gallery, testimonials, events, team, blog sections |
| `/about` | Mission, vision, values, volunteers, testimonials |
| `/causes` | Saare causes ki index |
| `/causes/[slug]` | Individual cause detail page (education, old-age-home, orphanage, food, donation, gaushala) |
| `/events` + `/events/[slug]` | Events listing + detail |
| `/blog` + `/blog/[slug]` | News & articles listing + detail |
| `/contact` | Contact info + working form (throttled API) |
| `/donations` | Donation form (Razorpay checkout — details neeche) |

### UI/UX Features
- **Responsive Navbar** — desktop par *Causes hover dropdown*, mobile par drawer + accordion submenu.
- **Unified nav config** — `lib/nav.ts` se Navbar aur Footer dono chalte hain (single source of truth).
- **Page transitions** — `PageTransition` har route change par fade/slide + scroll-top.
- **Animated PageHero** — har inner page ka breadcrumb hero.
- **Scroll reveal** — `Reveal` component se sections scroll par animate hote hain.
- **Custom animated SVG icon set** — `ui/Icon.tsx` (emoji nahi, draw-in + hover micro-motion).
- **Accessibility** — `reducedMotion="user"` respect, `sr-only` labels, aria attributes, min touch-target sizes (`min-h-11`).
- **Smart image handling** — har image field `Asset = { url, alt } | null`; `null` = placeholder, URL aate hi `<Media>` next/image se render karta hai. `next.config.mjs` mein remotePatterns configured.

### Public API Endpoints (backend)
- `GET /home`, `/causes`, `/causes/{slug}`, `/events`, `/events/{slug}`, `/blog`, `/blog/{slug}` — versioned cached
- `POST /contact`, `POST /newsletter` — **rate-limited** (`throttle:10,1`)

---

## 🖥️ Admin Panel Features

### Pages (App Router — `(admin)` group, 30+ modules)

**Core:**
- `/admin/login`, `/admin/forgot-password`, `/admin/reset-password` — auth flow
- `/admin/dashboard` — permission-aware analytics dashboard
- `/admin/forbidden` — 403 access-denied page

**Content Management (full CRUD):**
- **Causes** (program fields ke saath), **Campaigns**, **Events** (badge support), **Stories**, **Blog** + **Blog Categories**
- **Gallery** + **Gallery Categories**, **Media** library
- **Team Members**, **Testimonials**, **FAQs**, **Documents**, **Impact Statistics**, **Announcements**

**Engagement & Operations:**
- **Volunteers** — list/detail/approve/reject workflow
- **Fundraisers** — approval workflow (approve/reject)
- **Support Requests** — status management
- **Contact Messages** — read/status/delete
- **Newsletter Subscribers** — list/delete
- **Beneficiaries** — sensitive data, **branch-scoped** access

**Finance (read-focused):**
- **Donations** — list/detail + receipt edit
- **Transactions** — read-only gateway transaction log
- **Donation Overview** — interactive graph page (range/group/compare filters)

**Administration:**
- **Admins** — create/edit, enable/disable, force password reset, delete
- **Roles** — RBAC role management
- **Permissions** — read-only matrix view (module × action)
- **Branches** — multi-branch management
- **Settings** — key-value site settings
- **Activity Logs** — full audit trail viewer

### Dashboard (permission-aware, data-scope aware)
- Donation totals (total, this-month, one-time vs monthly split) — **ek hi aggregate SQL round-trip** (6 alag queries nahi)
- **12-month donation trend** (zero-filled, scoped)
- Recent donations feed
- Campaign performance (top 5 by raised amount)
- Volunteers/fundraisers/support-requests pending counts
- New contact messages + recent 5 messages
- Upcoming events, recent activity logs
- **ETag support** — unchanged data par `304 Not Modified` (bandwidth bachata hai)

### Donations Overview API (interactive analytics)
- Ranges: `7d / 30d / 90d / 12m / ytd / all / custom` (custom max 5 saal)
- Auto/forced grouping: day/week/month (empty buckets **zero-filled** taaki chart line continuous rahe)
- Period **compare mode** — previous period totals + change %
- Filters: cause, campaign
- Summary: total, count, avg, largest, unique donors
- Breakdowns: by cause (top 8), by type, top campaigns
- MySQL + SQLite dono drivers ke liye SQL expressions (production aur tests dono chalte hain)

### Admin Panel UX Features
- **Generic `CrudPage` component** — har admin list route isi se render hota hai: search (350ms debounced), pagination, sort, create/edit modal, delete confirm, row actions, validation errors per-field
- **Mobile card view** — < 640px par table ki jagah cards (horizontal scroll nahi)
- **⌘K / Ctrl+K command palette** — FLIP morph animation (search button se panel tak), permission-filtered page search, Esc close
- **Notification bell** — unread badge, mark-all-read, notification detail modal (donor/contact info)
- **User dropdown** — name/role/branch badge + logout
- **Reload button** — saari admin queries invalidate + RSC refresh (bina full page load)
- **Breadcrumbs** — active nav item se auto-generated
- **Toast system** — success/error feedback har mutation par
- **Loading skeletons** — `TableSkeleton`, `loading.tsx` routes, shimmer states
- **Degraded mode banner** — backend down ho to session bana rehta hai, error flag dikhta hai

---

## 🔐 Authentication & RBAC

### Auth Flow (Dual-mode Sanctum)
- **Login**: session-based SPA cookie auth (`web` guard + session regenerate) **+** personal access token (localStorage `rf_token`) — dono ek saath
- **`remember me`** support
- **Role gate**: sirf `super-admin`, `admin`, `staff` login kar sakte hain; disabled accounts blocked + logged
- `GET /auth/me` — background refresh (5 min staleTime), `rf_user` localStorage se **instant first paint** (no hydration flash)
- `POST /auth/logout` — token revoke + session invalidate + token regenerate
- **Forgot/Reset password** — Laravel Password broker, min 10-char policy, account-existence reveal nahi hota

### RBAC System (custom-built, package ke bina)
- **Roles**: `super-admin` (`*` wildcard), `admin` (sab kuch except admins/roles/permissions/settings/activity-logs), `staff` (operational), `member`
- **Permission catalogue**: 26 modules × actions (view/create/update/delete/publish/approve/upload/export/refund) — `module.action` slug format
- **Per-user permission overrides**: `null` = role inherit, `[]` = explicitly none, `[...]` = custom set — Super Admin choose karta hai
- **Module wildcards**: `donations.*` grant = saare donations actions
- **Backend enforcement**: custom `EnsureUserHasPermission` middleware **har admin route par** (`permission:donations.view` etc.)
- **Frontend enforcement**: `AuthProvider.can()` helper + permission-filtered sidebar/nav items
- **Data scopes** (4 levels): `GLOBAL`, `OWN_BRANCH`, `ASSIGNED_RECORDS`, `OWN_RECORDS` — `DonationScope::apply()` queries ko automatically scope karta hai; beneficiaries branch-scoped hain

### Route Protection (Edge)
- `middleware.ts` — `/admin/*` routes bina session cookie ke `/admin/login` par redirect (intended destination `?next=` param ke saath yaad rakhta hai); already-logged-in user login page se seedha dashboard par

---

## 💳 Donation & Payment System (Razorpay)

Anonymous donor flow — **auth ki zaroorat nahi**, signature-based verification:

```
1. POST /checkout/order     → pending Donation + Razorpay order (DB transaction mein)
2. Donor browser mein Razorpay checkout complete karta hai (checkout.js lazy-load)
3. POST /checkout/verify    → HMAC-SHA256 signature verify → donation success + receipt number
4. POST /razorpay/webhook   → server-side authoritative confirmation (idempotent)
```

**Features:**
- One-time + monthly donation types, cause/campaign association, anonymous flag
- Donation numbers: `DON-YYYYMMDD-XXXXXX`, receipt numbers: `80G-YYYY-#####`
- `PaymentTransaction` model — gateway order/payment IDs, status, full gateway response store hota hai
- **Webhook** — `payment.captured` / `payment.failed` events, HMAC signature verify, idempotent (double-processing nahi hoti)
- Success par **super admins ko database notification** (dashboard bell) + `NewDonationReceived` notification class
- Rate-limited endpoints (`throttle:20,1` / `throttle:40,1`)
- Payment not configured ho to graceful 503 message
- Frontend: amount presets (₹500/1000/2500/5000), custom amount, **impact message per amount**, cause selector, frequency toggle, animated success/error states

---

## 🔔 Notification System

- Laravel **database notifications** — `NewDonationReceived`, `NewContactMessageReceived`
- `GET /notifications` + `POST /notifications/read-all` (auth:sanctum — sirf apni notifications)
- Admin bell dropdown: unread count badge, donation vs contact color-coding, detail modal, "View pending items" smart link (sabse pehle wali pending category par route karta hai)

---

## ⚡ Caching & Performance Optimizations

| Layer | Optimization |
|---|---|
| **Backend — public content** | `PublicCache` versioned keys (`public:v{N}:…`) — content save/delete par model hooks se version bump, purane keys TTL par expire |
| **Backend — dashboard** | `DashboardCache` per-user versioned cache (120s) — model changes par auto-invalidate (`BumpsDashboardCache` concern) |
| **Backend — HTTP** | ETag + `304 Not Modified` dashboard par |
| **Frontend — admin** | TanStack Query: stale-while-revalidate, `keepPreviousData` (pagination/search par skeleton flash nahi), 10-min lookup caches, **localStorage persistence** (reload par instant render) |
| **Frontend — query keys** | Central `lib/query/keys.ts` (qk) — cross-module cache invalidation (`DASHBOARD_FEEDERS` set: crud mutation ke baad dashboard queries auto-invalidate) |
| **SQL** | Aggregate queries (ek round-trip), grouped series (no N+1), **composite index migration** donations par, eager loading (`with`) |
| **Forms** | Debounced search, optimistic UI patterns |

---

## 🗄️ Database Design

**30+ Eloquent Models** with migrations:

- **RBAC**: `Role`, `User` (status, data_scope, permissions_override, last_login_at, soft deletes), `Branch`
- **Finance**: `Donation`, `PaymentTransaction`, `RecurringDonation`
- **People**: `TeamMember`, `Volunteer`, `Fundraiser`, `Beneficiary` (branch-scoped), `NewsletterSubscriber`
- **Content**: `Cause` (program fields), `Campaign`, `Event` (badge), `BlogPost`, `BlogCategory`, `Story`, `GalleryImage`, `GalleryCategory`, `Testimonial`, `Faq`, `ImpactStatistic`, `Announcement`, `Setting`, `Media`, `Document`, `ContactMessage`, `SupportRequest`
- **Platform**: `ActivityLog`

**Patterns:**
- **Soft deletes** (Users)
- **`FlushesPublicCache` / `BumpsDashboardCache` model concerns** — content save/delete par caches automatic invalidate
- **BaseCrudController** — generic permission-aware CRUD (filters, search, sort, pagination) jo subclasses extend karte hain (auto-slugs, protected rows, approval workflows hooks ke saath)
- **Seeders** — `DatabaseSeeder` (roles, permissions, branches, demo users, causes) + `CauseProgramSeeder`, `HomeSettingsSeeder`, `DemoContentSeeder`, `ImpactStatsSeeder` — sab clearly "DEMO DATA" labelled

---

## 🛡️ Security Features

- ✅ CSRF-secure session auth + `credentials: "include"` SPA cookies
- ✅ Bcrypt/Argon password hashing (`'password' => 'hashed'` cast)
- ✅ HMAC-SHA256 signature verification (verify + webhook dono, `hash_equals` timing-safe)
- ✅ Rate limiting — auth (`6,1`), contact/newsletter (`10,1`), checkout (`20,1`/`40,1`)
- ✅ Permission middleware har admin route par + data-scope query scoping
- ✅ Disabled account login-block + audit log
- ✅ Account-existence disclosure nahi (forgot password)
- ✅ Validation har request par (Laravel validator + `StoreAdminRequest` form request)
- ✅ SQL injection safe (Eloquent bindings), XSS safe (React escaping)
- ✅ Passwords kabhi plaintext store nahi (`CreateSuperAdmin` command: interactive hidden input, min 10 chars, confirm)
- ✅ Full audit trail — `ActivityLogger` service (user, action, module, subject, IP, user-agent)

---

## 🧪 Testing

**PHPUnit 11 Feature Tests (4 suites):**
- `AuthAndRbacTest` — login flow, role gates, permission enforcement
- `AdminPermissionsAssignmentTest` — per-user overrides, wildcards
- `DonationsOverviewTest` — analytics API ranges/grouping/scoping
- `PublicContentTest` — public endpoints

Tests **SQLite** par chalte hain (MySQL-compatible SQL expressions dono drivers ke liye likhe gaye hain).

**Frontend**: TypeScript strict mode (`tsconfig.json`) — build-time type safety.

---

## 📁 Project Structure

```
├── app/
│   ├── (site)/            # Public website (12+ routes, [slug] dynamic routes)
│   ├── (admin)/admin/     # Admin panel (30+ module pages, (dashboard) route group)
│   └── layout.tsx, globals.css
├── components/
│   ├── admin/             # AuthProvider, CrudPage, Sidebar, Topbar, Modal, Toast, dashboard graphs
│   ├── forms/             # ContactForm, DonationForm (Razorpay)
│   ├── layout/            # Navbar, Footer, PageTransition
│   ├── sections/          # Hero, About, Causes, Gallery, Testimonials, Events, News…
│   ├── ui/                # Icon (animated SVG), Media, PageHero, Reveal, Heading, Logo, CtaBand
│   └── hooks/             # useGsap
├── lib/
│   ├── api-client.ts      # Single API entry point + ApiError + envelopes
│   ├── services/          # auth, admin (CRUD + lookups), dashboard, checkout, notifications
│   ├── query/             # keys.ts (qk), query-client.ts (persistence)
│   ├── types/             # admin-user, backend contracts
│   ├── permissions.ts     # Permission catalogue (backend mirror)
│   ├── content.ts         # API content + static fallback mapping
│   └── nav.ts, format.ts, utils.ts
├── middleware.ts          # Edge admin-route guard
└── backend/
    ├── app/
    │   ├── Http/Controllers/Api/
    │   │   ├── Admin/     # 30+ controllers (BaseCrudController se extend)
    │   │   ├── Auth/      # AuthController (login/me/logout/forgot/reset)
    │   │   ├── Public/    # PublicController, DonationCheckoutController
    │   │   └── NotificationsController.php
    │   ├── Http/Middleware/EnsureUserHasPermission.php
    │   ├── Models/        # 30+ models + cache concerns
    │   ├── Services/ActivityLogger.php
    │   ├── Support/       # PublicCache, DashboardCache, DonationScope
    │   ├── Notifications/ # NewDonationReceived, NewContactMessageReceived
    │   └── Console/Commands/CreateSuperAdmin.php
    ├── database/migrations/   # 12 migration files (RBAC, content, donations, platform + perf indexes)
    ├── database/seeders/      # Roles/permissions/demo content seeders
    ├── routes/api.php         # v1 routes (public/auth/notifications/admin — sab permission-tagged)
    ├── tests/Feature/         # 4 feature test suites
    └── config/                # sanctum, razorpay, cors
```

---

## 🚀 Setup & Run Commands

### Frontend
```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
```

### Backend
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan app:create-super-admin   # interactive, hashed password
php artisan serve                    # http://localhost:8000
```

### Environment Variables
```env
# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:8000

# Backend (.env)
DB_CONNECTION=mysql
RAZORPAY_KEY_ID=…
RAZORPAY_KEY_SECRET=…
RAZORPAY_WEBHOOK_SECRET=…
```

### Demo Accounts (seeders — sirf development)
| Role | Email | Password |
|---|---|---|
| Super Admin | superadmin@raghuvar.test | SuperAdmin@123 |
| Admin | rahul@raghuvar.test | Admin@12345 |
| Staff | priya@raghuvar.test | Staff@12345 |

---

## ✅ Ek Nazar Mein — Kya Kya Bana Chuke Hain

- ✅ Responsive public website (12+ pages, animations, dynamic content)
- ✅ Full admin panel (30+ modules, generic CRUD system)
- ✅ Custom RBAC (roles + 26 permission modules + per-user overrides + data scopes)
- ✅ Razorpay payment gateway (order → verify → webhook, idempotent, SDK-free)
- ✅ Dual-mode Sanctum auth (session cookie + token) + password reset flow
- ✅ Permission-aware analytics dashboard + interactive donations overview (ETag, caching, compare mode)
- ✅ Real-time notification bell (database notifications)
- ✅ Activity logging / audit trail
- ✅ Multi-branch support + branch-scoped data access
- ✅ Multi-layer caching (backend versioned caches + frontend TanStack persistence)
- ✅ Edge middleware route protection
- ✅ Feature test suite + TypeScript strict typing
- ✅ Accessibility (reduced motion, ARIA, keyboard shortcuts, touch targets)

<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\Auth\AuthController;
use App\Http\Controllers\Api\NotificationsController;
use App\Http\Controllers\Api\Public\DonationCheckoutController;
use App\Http\Controllers\Api\Public\PublicController;
use App\Http\Controllers\Api\Admin\ActivityLogsController;
use App\Http\Controllers\Api\Admin\AdminsController;
use App\Http\Controllers\Api\Admin\AnnouncementsController;
use App\Http\Controllers\Api\Admin\BeneficiariesController;
use App\Http\Controllers\Api\Admin\BlogCategoriesController;
use App\Http\Controllers\Api\Admin\BlogController;
use App\Http\Controllers\Api\Admin\BranchesController;
use App\Http\Controllers\Api\Admin\CampaignsController;
use App\Http\Controllers\Api\Admin\CausesController;
use App\Http\Controllers\Api\Admin\ContactMessagesController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\DocumentsController;
use App\Http\Controllers\Api\Admin\DonationsController;
use App\Http\Controllers\Api\Admin\EventsController;
use App\Http\Controllers\Api\Admin\FaqsController;
use App\Http\Controllers\Api\Admin\FundraisersController;
use App\Http\Controllers\Api\Admin\GalleryCategoriesController;
use App\Http\Controllers\Api\Admin\GalleryImagesController;
use App\Http\Controllers\Api\Admin\ImpactStatisticsController;
use App\Http\Controllers\Api\Admin\MediaController;
use App\Http\Controllers\Api\Admin\NewsletterSubscribersController;
use App\Http\Controllers\Api\Admin\RolesController;
use App\Http\Controllers\Api\Admin\SettingsController;
use App\Http\Controllers\Api\Admin\StoriesController;
use App\Http\Controllers\Api\Admin\SupportRequestsController;
use App\Http\Controllers\Api\Admin\TeamMembersController;
use App\Http\Controllers\Api\Admin\TestimonialsController;
use App\Http\Controllers\Api\Admin\TransactionsController;
use App\Http\Controllers\Api\Admin\UploadsController;
use App\Http\Controllers\Api\Admin\UsersLookupController;
use App\Http\Controllers\Api\Admin\VolunteersController;

/*
|--------------------------------------------------------------------------
| API v1
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    // ------------------------------------------------------------------
    // Public endpoints
    // ------------------------------------------------------------------
    Route::get('/home', [PublicController::class, 'home']);
    Route::get('/causes', [PublicController::class, 'causes']);
    Route::get('/causes/{slug}', [PublicController::class, 'causeShow']);
    Route::get('/events', [PublicController::class, 'events']);
    Route::get('/events/{slug}', [PublicController::class, 'eventShow']);
    Route::get('/blog', [PublicController::class, 'blog']);
    Route::get('/blog/{slug}', [PublicController::class, 'blogShow']);
    Route::post('/contact', [PublicController::class, 'contact'])->middleware('throttle:10,1');
    Route::post('/newsletter', [PublicController::class, 'newsletter'])->middleware('throttle:10,1');

    // Razorpay checkout (donor anonymous hota hai — auth nahi, signature se verify)
    Route::post('/checkout/order', [DonationCheckoutController::class, 'order'])->middleware('throttle:20,1');
    Route::post('/checkout/verify', [DonationCheckoutController::class, 'verify'])->middleware('throttle:40,1');
    Route::post('/razorpay/webhook', [DonationCheckoutController::class, 'webhook']);

    // ------------------------------------------------------------------
    // Auth
    // ------------------------------------------------------------------
    Route::prefix('auth')->middleware('throttle:6,1')->group(function () {
        Route::post('/login', [AuthController::class, 'login']);
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
        Route::post('/reset-password', [AuthController::class, 'resetPassword']);
    });

    Route::prefix('auth')->middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });

    // Notifications (bell dropdown) — sirf logged-in user apni dekhe
    Route::prefix('notifications')->middleware('auth:sanctum')->group(function () {
        Route::get('/', [NotificationsController::class, 'index']);
        Route::post('/read-all', [NotificationsController::class, 'readAll']);
    });

    // ------------------------------------------------------------------
    // Admin (auth:sanctum + permission middleware on every route)
    // ------------------------------------------------------------------
    Route::prefix('admin')->middleware(['auth:sanctum'])->group(function () {

        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->middleware('permission:dashboard.view');

        Route::get('/dashboard/donations-overview', [DashboardController::class, 'donationsOverview'])
            ->middleware('permission:donations.view');

        // Admin management (admins.*)
        Route::get('/admins', [AdminsController::class, 'index'])->middleware('permission:admins.view');
        Route::post('/admins', [AdminsController::class, 'store'])->middleware('permission:admins.create');
        Route::get('/admins/{admin}', [AdminsController::class, 'show'])->middleware('permission:admins.view');
        Route::put('/admins/{admin}', [AdminsController::class, 'update'])->middleware('permission:admins.update');
        Route::patch('/admins/{admin}', [AdminsController::class, 'update'])->middleware('permission:admins.update');
        Route::patch('/admins/{admin}/disable', [AdminsController::class, 'disable'])->middleware('permission:admins.update');
        Route::patch('/admins/{admin}/enable', [AdminsController::class, 'enable'])->middleware('permission:admins.update');
        Route::post('/admins/{admin}/reset-password', [AdminsController::class, 'resetPassword'])->middleware('permission:admins.update');
        Route::delete('/admins/{admin}', [AdminsController::class, 'destroy'])->middleware('permission:admins.delete');

        // RBAC: roles + branches
        Route::apiResource('roles', RolesController::class)->middleware('permission:roles.view');
        Route::apiResource('branches', BranchesController::class)->middleware('permission:branches.view');

        // Content
        Route::apiResource('causes', CausesController::class)->middleware('permission:causes.view');
        Route::apiResource('campaigns', CampaignsController::class)->middleware('permission:campaigns.view');
        Route::apiResource('events', EventsController::class)->middleware('permission:events.view');
        Route::apiResource('stories', StoriesController::class)->middleware('permission:stories.view');
        Route::apiResource('blog', BlogController::class)->middleware('permission:blog.view');
        Route::apiResource('blog-categories', BlogCategoriesController::class)->middleware('permission:blog.view');
        Route::apiResource('gallery', GalleryImagesController::class)->middleware('permission:gallery.view');
        Route::apiResource('gallery-categories', GalleryCategoriesController::class)->middleware('permission:gallery.view');
        Route::apiResource('team', TeamMembersController::class)->middleware('permission:team.view');
        Route::apiResource('testimonials', TestimonialsController::class)->middleware('permission:testimonials.view');
        Route::apiResource('faqs', FaqsController::class)->middleware('permission:faqs.view');
        Route::apiResource('documents', DocumentsController::class)->middleware('permission:documents.view');
        Route::apiResource('media', MediaController::class)->middleware('permission:media.view');

        // File upload — Site Content jaise editors ke "Image URL" fields ke
        // saath "Upload" button. Server Cloudinary par signed upload karta hai.
        Route::post('uploads', [UploadsController::class, 'store'])
            ->middleware(['permission:media.upload', 'throttle:30,1']);

        // Engagement
        Route::get('volunteers', [VolunteersController::class, 'index'])->middleware('permission:volunteers.view');
        Route::get('volunteers/{id}', [VolunteersController::class, 'show'])->middleware('permission:volunteers.view');
        Route::put('volunteers/{id}', [VolunteersController::class, 'update'])->middleware('permission:volunteers.update');
        Route::patch('volunteers/{id}', [VolunteersController::class, 'update'])->middleware('permission:volunteers.update');
        Route::patch('volunteers/{id}/approve', [VolunteersController::class, 'approve'])->middleware('permission:volunteers.approve');
        Route::patch('volunteers/{id}/reject', [VolunteersController::class, 'reject'])->middleware('permission:volunteers.approve');
        Route::delete('volunteers/{id}', [VolunteersController::class, 'destroy'])->middleware('permission:volunteers.delete');

        Route::get('fundraisers', [FundraisersController::class, 'index'])->middleware('permission:fundraisers.view');
        Route::get('fundraisers/{id}', [FundraisersController::class, 'show'])->middleware('permission:fundraisers.view');
        Route::put('fundraisers/{id}', [FundraisersController::class, 'update'])->middleware('permission:fundraisers.update');
        Route::patch('fundraisers/{id}', [FundraisersController::class, 'update'])->middleware('permission:fundraisers.update');
        Route::patch('fundraisers/{id}/approve', [FundraisersController::class, 'approve'])->middleware('permission:fundraisers.approve');
        Route::patch('fundraisers/{id}/reject', [FundraisersController::class, 'reject'])->middleware('permission:fundraisers.approve');
        Route::delete('fundraisers/{id}', [FundraisersController::class, 'destroy'])->middleware('permission:fundraisers.delete');

        Route::get('support-requests', [SupportRequestsController::class, 'index'])->middleware('permission:support_requests.view');
        Route::get('support-requests/{id}', [SupportRequestsController::class, 'show'])->middleware('permission:support_requests.view');
        Route::put('support-requests/{id}', [SupportRequestsController::class, 'update'])->middleware('permission:support_requests.update');
        Route::patch('support-requests/{id}', [SupportRequestsController::class, 'update'])->middleware('permission:support_requests.update');
        Route::delete('support-requests/{id}', [SupportRequestsController::class, 'destroy'])->middleware('permission:support_requests.delete');

        // Donations (financial — read + receipt edit; transactions read-only)
        Route::get('donations', [DonationsController::class, 'index'])->middleware('permission:donations.view');
        Route::get('donations/{id}', [DonationsController::class, 'show'])->middleware('permission:donations.view');
        Route::patch('donations/{id}', [DonationsController::class, 'update'])->middleware('permission:donations.view');
        Route::get('transactions', [TransactionsController::class, 'index'])->middleware('permission:transactions.view');
        Route::get('transactions/{id}', [TransactionsController::class, 'show'])->middleware('permission:transactions.view');

        // Contact messages + newsletter
        Route::get('contact-messages', [ContactMessagesController::class, 'index'])->middleware('permission:support_requests.view');
        Route::get('contact-messages/{id}', [ContactMessagesController::class, 'show'])->middleware('permission:support_requests.view');
        Route::patch('contact-messages/{id}', [ContactMessagesController::class, 'update'])->middleware('permission:support_requests.update');
        Route::delete('contact-messages/{id}', [ContactMessagesController::class, 'destroy'])->middleware('permission:support_requests.delete');
        Route::get('newsletter-subscribers', [NewsletterSubscribersController::class, 'index'])->middleware('permission:support_requests.view');
        Route::delete('newsletter-subscribers/{id}', [NewsletterSubscribersController::class, 'destroy'])->middleware('permission:support_requests.delete');

        // Beneficiaries (sensitive, branch-scoped)
        Route::apiResource('beneficiaries', BeneficiariesController::class)->middleware('permission:beneficiaries.view');

        // People & platform content
        Route::apiResource('impact-statistics', ImpactStatisticsController::class)->middleware('permission:settings.view');
        Route::apiResource('announcements', AnnouncementsController::class)->middleware('permission:settings.view');

        // Settings + audit
        Route::get('settings', [SettingsController::class, 'index'])->middleware('permission:settings.view');
        Route::post('settings', [SettingsController::class, 'store'])->middleware('permission:settings.update');
        Route::get('settings/{id}', [SettingsController::class, 'show'])->middleware('permission:settings.view');
        Route::put('settings/{id}', [SettingsController::class, 'update'])->middleware('permission:settings.update');
        Route::patch('settings/{id}', [SettingsController::class, 'update'])->middleware('permission:settings.update');
        Route::delete('settings/{id}', [SettingsController::class, 'destroy'])->middleware('permission:settings.update');
        Route::get('activity-logs', [ActivityLogsController::class, 'index'])->middleware('permission:activity_logs.view');
        Route::get('activity-logs/{id}', [ActivityLogsController::class, 'show'])->middleware('permission:activity_logs.view');

        // Shared lookups
        Route::get('users-lookup', [UsersLookupController::class, 'index'])
            ->middleware('permission:support_requests.view');
    });
});

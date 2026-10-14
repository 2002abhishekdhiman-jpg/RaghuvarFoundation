<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Cloudinary — admin file uploads
    |--------------------------------------------------------------------------
    | Admin → Site Content (aur baaki editors) ke image fields me "Upload"
    | dabane par backend is config se signed upload Cloudinary ko bhejta hai.
    | API secret sirf yahan (.env) rehta hai — browser/me kabhi nahi jata.
    |
    | Console: https://console.cloudinary.com/ → Settings → API Keys
    |
    |   CLOUDINARY_CLOUD_NAME=demo
    |   CLOUDINARY_API_KEY=123456789012345
    |   CLOUDINARY_API_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxx
    |   CLOUDINARY_FOLDER=raghuvar/site
    */

    'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
    'api_key' => env('CLOUDINARY_API_KEY'),
    'api_secret' => env('CLOUDINARY_API_SECRET'),

    /** Media library me kis folder ke under assets aayenge. */
    'folder' => env('CLOUDINARY_FOLDER', 'raghuvar/site'),
];

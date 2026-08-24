<?php

use Illuminate\Support\Facades\Route;
use Modules\Blog\Http\Controllers\ArticleController;
use Modules\Blog\Http\Controllers\BlogController;

// To musi być wyżej niż /blogs wywołuje błąd Unauthorized
Route::prefix('blog')->name('blog.')->group(function () {    
    Route::resource('articles', ArticleController::class)->names('articles');
});

// To musi być niżej niż /blogs/articles
Route::resource('blog', BlogController::class)->names('blog');

// Route::middleware(['auth', 'verified'])->group(function () {
//     Route::resource('blog', BlogController::class)->names('blog');
// });
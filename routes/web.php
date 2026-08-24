<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'Welcome')->name('home');

// Error without route
Route::inertia('/login', 'Welcome')->name('login');

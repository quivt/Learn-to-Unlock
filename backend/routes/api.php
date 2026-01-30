<?php

use App\Http\Controllers\Api\TopicController;
use App\Http\Controllers\Api\VocabularyController;
use Illuminate\Support\Facades\Route;

Route::middleware(['throttle:100,1'])->group(function () {
    Route::group(['prefix' => 'topics'], function () {
        Route::get('/', [TopicController::class, 'index']);
        Route::get('/{slug}', [TopicController::class, 'show']);
    });

    Route::group(['prefix' => 'vocabulary'], function () {
        Route::get('/', [VocabularyController::class, 'index']);
        Route::get('/{id}', [VocabularyController::class, 'show']);
    });

    Route::group(['prefix' => 'tasks'], function () {
        Route::post('/generate', [VocabularyController::class, 'generateTask']);
    });
});

<?php

namespace App\Providers;

use App\Services\AIService;
use App\Services\Contracts\ImageGenerationServiceInterface;
use App\Services\GeminiService;
use App\Services\OpenAIService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->register(RepositoryProvider::class);

        $this->app->singleton(ImageGenerationServiceInterface::class, function ($app) {
            $provider = config('services.ai.provider', 'openai');

            if ($provider === 'gemini') {
                return new GeminiService();
            }

            return new OpenAIService();
        });

        $this->app->singleton(AIService::class);
    }

    public function boot(): void
    {
        //
    }
}

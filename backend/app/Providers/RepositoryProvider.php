<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Repositories\Contracts\TopicRepositoryInterface;
use App\Repositories\Contracts\VocabularyRepositoryInterface;
use App\Repositories\TopicRepository;
use App\Repositories\VocabularyRepository;

class RepositoryProvider extends ServiceProvider
{
    /**
     * Register the service provider.
     *
     * @return void
     */
    public function register(): void
    {
        $this->app->bind(TopicRepositoryInterface::class, TopicRepository::class);
        $this->app->bind(VocabularyRepositoryInterface::class, VocabularyRepository::class);
    }

    /**
     * Bootstrap the service provider.
     *
     * @return void
     */
    public function boot(): void
    {
        //
    }
}

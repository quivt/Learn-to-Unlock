<?php

namespace App\Repositories\Contracts;

use App\Models\Topic;
use App\Repositories\IBaseRepository;
use Illuminate\Database\Eloquent\Collection;

interface TopicRepositoryInterface extends IBaseRepository
{
    public function all(array $columns = ['*']): Collection;

    public function findBySlug(string $slug, array $relations = []): ?Topic;
}

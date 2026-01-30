<?php

namespace App\Repositories;

use App\Models\Topic;
use App\Repositories\Contracts\TopicRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

class TopicRepository extends BaseRepository implements TopicRepositoryInterface
{
    /**
     * @return string
     */
    public function model(): string
    {
        return Topic::class;
    }

    /**
     * Get all topics.
     *
     * @param array $columns
     * @return Collection
     */
    public function all(array $columns = ['*']): Collection
    {
        return $this->model->query()
            ->withCount('vocabulary')
            ->get($columns);
    }

    /**
     * Find a topic by slug.
     *
     * @param string $slug
     * @param array $relations
     * @return Topic|null
     */
    public function findBySlug(string $slug, array $relations = []): ?Topic
    {
        return $this->model->query()
            ->with($relations)
            ->withCount('vocabulary')
            ->where('slug', $slug)
            ->first();
    }
}

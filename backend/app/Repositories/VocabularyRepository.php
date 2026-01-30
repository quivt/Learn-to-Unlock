<?php

namespace App\Repositories;

use App\Models\Vocabulary;
use App\Repositories\Contracts\VocabularyRepositoryInterface;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;

class VocabularyRepository extends BaseRepository implements VocabularyRepositoryInterface
{
    /**
     * @return string
     */
    public function model(): string
    {
        return Vocabulary::class;
    }

    /**
     * Find a vocabulary by topics.
     *
     * @param array $topicSlugs
     * @param string|null $difficulty
     * @param array $excludeWords
     * @return Vocabulary|null
     */
    public function findByTopics(array $topicSlugs, ?string $difficulty = null, array $excludeWords = []): ?Vocabulary
    {
        return $this->model->query()
            ->with('topic')
            ->whereHas('topic', function ($q) use ($topicSlugs) {
                $q->whereIn('slug', $topicSlugs);
            })
            ->when($difficulty, function ($query) use ($difficulty) {
                $query->where('difficulty', $difficulty);
            })
            ->when(!empty($excludeWords), function ($query) use ($excludeWords) {
                $query->whereNotIn('word', $excludeWords);
            })
            ->inRandomOrder()
            ->first();
    }

    /**
     * Get a random vocabulary by topics.
     *
     * @param array $topicSlugs
     * @param string|null $difficulty
     * @param array $excludeWords
     * @return Vocabulary|null
     */
    public function getRandomByTopics(array $topicSlugs, ?string $difficulty = null, array $excludeWords = []): ?Vocabulary
    {
        return $this->model->query()
            ->with('topic')
            ->whereHas('topic', function ($q) use ($topicSlugs) {
                $q->whereIn('slug', $topicSlugs);
            })
            ->when($difficulty, function ($query) use ($difficulty) {
                $query->where('difficulty', $difficulty);
            })
            ->when(!empty($excludeWords), function ($query) use ($excludeWords) {
                $query->whereNotIn('word', $excludeWords);
            })
            ->inRandomOrder()
            ->first();
    }

    /**
     * Get distractors for a vocabulary.
     *
     * @param array $correctWordIds
     * @param array $topicSlugs
     * @param string $difficulty
     * @param int $count
     * @return Collection
     */
    public function getDistractors(array $correctWordIds, array $topicSlugs, string $difficulty, int $count = 3): Collection
    {
        return $this->model->query()
            ->with('topic')
            ->whereHas('topic', function ($q) use ($topicSlugs) {
                $q->whereIn('slug', $topicSlugs);
            })
            ->where('difficulty', $difficulty)
            ->whereNotIn('id', $correctWordIds)
            ->inRandomOrder()
            ->limit($count)
            ->get();
    }

    /**
     * List vocabulary with pagination.
     *
     * @param array $filters
     * @param array $relations
     * @param int $perPage
     * @return LengthAwarePaginator
     */
    public function listWithPagination(array $filters, array $relations = [], int $perPage = 20): LengthAwarePaginator
    {
        return $this->model->query()
            ->with($relations)
            ->when(data_get($filters, 'topic'), function ($query, $topic) {
                $query->whereIn('topic_id', $topic);
            })
            ->when(data_get($filters, 'difficulty'), function ($query, $difficulty) {
                $query->where('difficulty', $difficulty);
            })
            ->when(data_get($filters, 'search'), function ($query, $search) {
                $query->where('word', 'like', '%' . $search . '%');
            })
            ->paginate($perPage);
    }

    /**
     * @param int $id
     * @param array $relations
     * @return Vocabulary|null
     */
    public function findById(int $id, array $relations = []): ?Vocabulary
    {
        return $this->model->query()
            ->with($relations)
            ->find($id);
    }
}

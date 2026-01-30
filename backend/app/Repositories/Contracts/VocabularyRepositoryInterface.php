<?php

namespace App\Repositories\Contracts;

use App\Models\Vocabulary;
use App\Repositories\IBaseRepository;
use Illuminate\Support\Collection;
use Illuminate\Pagination\LengthAwarePaginator;

interface VocabularyRepositoryInterface extends IBaseRepository
{
    public function findById(int $id, array $relations = []): ?Vocabulary;

    public function findByTopics(array $topicSlugs, ?string $difficulty = null, array $excludeWords = []): ?Vocabulary;

    public function getRandomByTopics(array $topicSlugs, ?string $difficulty = null, array $excludeWords = []): ?Vocabulary;

    public function getDistractors(array $correctWordIds, array $topicSlugs, string $difficulty, int $count = 3): Collection;

    public function listWithPagination(array $filters, array $relations = [], int $perPage = 20): LengthAwarePaginator;
}

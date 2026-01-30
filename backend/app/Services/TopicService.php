<?php

namespace App\Services;

use App\Models\Topic;
use App\Repositories\Contracts\TopicRepositoryInterface;
use Illuminate\Support\Collection;

class TopicService
{
    public function __construct(
        private TopicRepositoryInterface $topicRepository
    ) {
    }

    /**
     * Get all topics.
     *
     * @return Collection
     */
    public function getTopics(): Collection
    {
        return $this->topicRepository->all();
    }

    /**
     * Get a topic by slug.
     *
     * @param string $slug
     * @return Topic|null
     */
    public function getTopicBySlug(string $slug): ?Topic
    {
        return $this->topicRepository->findBySlug($slug);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ErrorResource;
use App\Http\Resources\Topic\TopicResource;
use App\Services\TopicService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class TopicController extends Controller
{
    public function __construct(
        private TopicService $topicService
    ) {
    }

    /**
     * Get all topics.
     *
     * @return AnonymousResourceCollection
     */
    public function index(): AnonymousResourceCollection
    {
        $topics = $this->topicService->getTopics();

        return TopicResource::collection($topics)->additional([
            'meta' => [
                'total' => $topics->count(),
            ],
        ]);
    }

    /**
     * Get a topic by slug.
     *
     * @param string $slug
     * @return TopicResource|ErrorResource
     */
    public function show(string $slug): TopicResource | ErrorResource
    {
        $topic = $this->topicService->getTopicBySlug($slug);

        if (! $topic) {
            return ErrorResource::make(404, 'Topic not found');
        }

        return TopicResource::make($topic);
    }
}

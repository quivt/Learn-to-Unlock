<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Vocabulary\GenerateTaskRequest;
use App\Http\Resources\ErrorResource;
use App\Http\Resources\Task\TaskResource;
use App\Http\Resources\Vocabulary\VocabularyCollectionResource;
use App\Http\Resources\Vocabulary\VocabularyResource;
use App\Services\VocabularyService;
use Illuminate\Http\Request;

class VocabularyController extends Controller
{
    public function __construct(
        private VocabularyService $vocabularyService
    ) {
    }

    /**
     * Get vocabulary list with pagination.
     *
     * @param Request $request
     * @return VocabularyCollectionResource
     */
    public function index(Request $request): VocabularyCollectionResource
    {
        $filters = $request->only(['topic', 'difficulty', 'search']);
        $limit   = min($request->integer('limit', 20), 100);

        $vocabulary = $this->vocabularyService->listWithPagination($filters, [], $limit);

        return VocabularyCollectionResource::make($vocabulary);
    }

    /**
     * Get a vocabulary by ID.
     *
     * @param int $id
     * @return VocabularyResource|ErrorResource
     */
    public function show(int $id): VocabularyResource | ErrorResource
    {
        $vocabulary = $this->vocabularyService->findById($id, ['topic']);

        if (! $vocabulary) {
            return ErrorResource::make(404, 'Vocabulary word not found');
        }

        return VocabularyResource::make($vocabulary);
    }

    /**
     * Generate a vocabulary learning task.
     *
     * @param GenerateTaskRequest $request
     * @return TaskResource|ErrorResource
     */
    public function generateTask(GenerateTaskRequest $request): TaskResource | ErrorResource
    {
        $task = $this->vocabularyService->generateTask(
            $request->input('topics'),
            $request->input('difficulty'),
            $request->input('taskType', 'random'),
            $request->input('excludeWords', [])
        );

        if (! $task || empty($task)) {
            return ErrorResource::make(500, 'Failed to generate task');
        }

        return TaskResource::make($task);
    }
}

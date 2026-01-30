<?php

namespace App\Services;

use App\Models\Vocabulary;
use App\Repositories\Contracts\VocabularyRepositoryInterface;
use Exception;
use Illuminate\Http\Client\RequestException;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class VocabularyService
{
    public function __construct(
        private VocabularyRepositoryInterface $vocabularyRepository,
        private AIService $aiService,
        private PixelService $pixelService
    ) {
    }

    /**
     * Get vocabulary with pagination.
     *
     * @param array $filters
     * @param array $relations
     * @param int $perPage
     * @return LengthAwarePaginator
     */
    public function listWithPagination(array $filters, array $relations = [], int $perPage = 20): LengthAwarePaginator
    {
        return $this->vocabularyRepository->listWithPagination($filters, ['topic', ...$relations], $perPage);
    }

    /**
     * Find a vocabulary by ID.
     *
     * @param int $id
     * @param array $relations
     * @return Vocabulary|null
     */
    public function findById(int $id, array $relations = []): ?Vocabulary
    {
        return $this->vocabularyRepository->findById($id, $relations);
    }

    /**
     * Generate a vocabulary learning task.
     *
     * @param array $topicSlugs
     * @param string|null $difficulty
     * @param string|null $taskType
     * @param array $excludeWords
     * @return array
     * @throws \Exception
     */
    public function generateTask(
        array $topicSlugs,
        ?string $difficulty = null,
        ?string $taskType = 'random',
        array $excludeWords = []
    ): array {
        try {
            $vocabulary = $this->vocabularyRepository->getRandomByTopics($topicSlugs, $difficulty, $excludeWords);

            throw_if(! $vocabulary, new \Exception('No vocabulary words available for the selected topics'));

            $finalTaskType = $this->determineTaskType($taskType);

            return $this->formatVocabularyTask($vocabulary, $finalTaskType, $topicSlugs);
        } catch (\Exception $e) {
            Log::warning('[VocabularyService] Error generating task', [
                'error'        => $e->getMessage(),
                'topics'       => $topicSlugs,
                'difficulty'   => $difficulty,
                'taskType'     => $taskType,
                'excludeWords' => $excludeWords,
            ]);

            return [];
        }
    }

    /**
     * Determine final task type based on preference.
     *
     * @param string|null $taskType
     * @return string
     */
    public function determineTaskType(?string $taskType): string
    {
        if ($taskType === 'random' || $taskType === null) {
            return rand(0, 1) === 0 ? 'text-input' : 'image-recognition';
        }

        return $taskType;
    }

    /**
     * Format vocabulary as a task response.
     *
     * @param Vocabulary $vocabulary
     * @param string $taskType
     * @param array $topicSlugs
     * @return array
     */
    public function formatVocabularyTask(Vocabulary $vocabulary, string $taskType, array $topicSlugs): array
    {
        $task = [
            'id'              => Str::uuid()->toString(),
            'wordId'          => $vocabulary->id,
            'word'            => $vocabulary->word,
            'definition'      => $vocabulary->definition,
            'definitionVi'    => $vocabulary->definition_vi,
            'exampleSentence' => $vocabulary->example_sentence,
            'topic'           => $vocabulary->topic->slug,
            'topicName'       => $vocabulary->topic->name,
            'difficulty'      => $vocabulary->difficulty,
            'taskType'        => $taskType,
            'correctAnswer'   => strtolower($vocabulary->word),
            'caseSensitive'   => false,
            'createdAt'       => now()->toDateTimeString('minutes'),
        ];

        if ($taskType === 'image-recognition') {
            $task = array_merge($task, $this->handleImageRecognitionTask($vocabulary, $topicSlugs));
        } else {
            $task['imageUrl']              = null;
            $task['multipleChoiceOptions'] = null;
            $task['correctAnswerIndex']    = null;
        }

        Log::info('[VocabularyService] Formatted vocabulary task', ['task' => $task, 'taskType' => $taskType]);

        return $task;
    }

    /**
     * Handle image recognition task setup.
     *
     * @param Vocabulary $vocabulary
     * @param array $topicSlugs
     * @return array
     */
    public function handleImageRecognitionTask(Vocabulary $vocabulary, array $topicSlugs): array
    {
        $imageUrl              = $this->handleImageGeneration($vocabulary);
        $multipleChoiceOptions = $this->generateMultipleChoiceOptions($vocabulary, $topicSlugs);
        $correctAnswerIndex    = array_search($vocabulary->word, $multipleChoiceOptions);

        return [
            'imageUrl'              => $imageUrl,
            'multipleChoiceOptions' => $multipleChoiceOptions,
            'correctAnswerIndex'    => $correctAnswerIndex !== false ? $correctAnswerIndex : null,
        ];
    }

    /**
     * Handle image generation for vocabulary.
     *
     * @param Vocabulary $vocabulary
     * @return string|null
     */
    public function handleImageGeneration(Vocabulary $vocabulary): ?string
    {
        try {
            Log::info('[VocabularyService] Generating image for vocabulary', ['word' => $vocabulary->word]);

            $result = $this->aiService->generateVocabularyImage(
                $vocabulary->word,
                $vocabulary->definition,
                $vocabulary->image_url
            );

            if (! $result['cached']) {
                $vocabulary->update([
                    'image_url'    => data_get($result, 'url'),
                    'image_prompt' => data_get($result, 'prompt'),
                    'cached_at'    => now(),
                ]);
                Log::info('[VocabularyService] Image generated and cached', [
                    'word' => $vocabulary->word,
                    'url'  => data_get($result, 'url'),
                ]);
            } else {
                Log::info('[VocabularyService] Using cached image', ['word' => $vocabulary->word]);
            }

            return data_get($result, 'url');
        } catch (RequestException $e) {
            $photos = $this->pixelService->getPhotoFromQuery($vocabulary->word);
            if (!$photos || empty($photos)) {
                return $vocabulary->image_url;
            }

            $photo = $photos[array_rand($photos)];
            $vocabulary->update([
                'image_url' => data_get($photo, 'src.medium'),
                'cached_at' => now(),
            ]);

            return data_get($photo, 'src.medium');
        } catch (Exception $e) {
            Log::warning('[VocabularyService] Image generation failed, using cached image', [
                'word'  => $vocabulary->word,
                'error' => $e->getMessage(),
            ]);

            return $vocabulary->image_url;
        }
    }

    /**
     * Generate multiple choice options for image recognition tasks.
     *
     * @param Vocabulary $correctWord
     * @param array $topicSlugs
     * @return array
     */
    public function generateMultipleChoiceOptions(Vocabulary $correctWord, array $topicSlugs): array
    {
        $distractors = $this->vocabularyRepository->getDistractors(
            [$correctWord->id],
            $topicSlugs,
            $correctWord->difficulty,
            3
        );

        $distractorWords = $distractors->pluck('word')->toArray();
        $options         = array_merge([$correctWord->word], $distractorWords);
        shuffle($options);

        return array_slice($options, 0, 4);
    }
}

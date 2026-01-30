<?php

namespace App\Services;

use App\Services\Contracts\ImageGenerationServiceInterface;
use App\Services\Traits\ImageCachingTrait;
use Exception;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class OpenAIService implements ImageGenerationServiceInterface
{
    use ImageCachingTrait;

    private string $apiKey;
    private string $apiUrl;
    private string $model;

    public function __construct()
    {
        $this->apiKey = config('services.ai.openai.api_key');
        $this->apiUrl = config('services.ai.openai.images_api_url');
        $this->model = config('services.ai.openai.images_model');
    }

    public function generateVocabularyImage(
        string $word,
        string $definition,
        ?string $existingImageUrl = null
    ): array {
        Log::info('[OpenAIService] Generating image for vocabulary', ['word' => $word]);

        if ($existingImageUrl && Storage::exists($this->getImagePath($existingImageUrl))) {
            Log::info('[OpenAIService] Using cached image', ['word' => $word]);
            return [
                'url' => $existingImageUrl,
                'prompt' => '',
                'cached' => true,
            ];
        }

        $prompt = $this->generateImagePrompt($word, $definition);

        try {
            Log::info('[OpenAIService] Calling OpenAI images API', [
                'word' => $word,
                'model' => $this->model,
            ]);

            $response = Http::withToken($this->apiKey)
                ->acceptJson()
                ->timeout(30)
                ->post($this->apiUrl, [
                    'model' => $this->model,
                    'prompt' => $prompt,
                    'n' => 1,
                    'size' => '1024x1024',
                    'quality' => 'standard',
                    'response_format' => 'url',
                ])
                ->throw(function (Response $response, RequestException $e) use ($word) {
                    Log::error('[OpenAIService] OpenAI API error', [
                        'status' => $response->status(),
                        'error' => $e->getMessage(),
                        'word' => $word,
                    ]);
                })
                ->json();

            $imageUrl = data_get($response, 'data.0.url');

            if (! $imageUrl) {
                throw new Exception('No image URL in OpenAI API response');
            }

            Log::info('[OpenAIService] Image generated successfully, caching', ['word' => $word]);
            $cachedUrl = $this->cacheImage($imageUrl, $word);

            return [
                'url' => $cachedUrl,
                'prompt' => $prompt,
                'cached' => false,
            ];
        } catch (Exception $e) {
            Log::error('[OpenAIService] Error generating vocabulary image', [
                'word' => $word,
                'error' => $e->getMessage(),
            ]);

            if ($existingImageUrl) {
                Log::info('[OpenAIService] Falling back to cached image', ['word' => $word]);
                return [
                    'url' => $existingImageUrl,
                    'prompt' => $prompt,
                    'cached' => true,
                ];
            }

            throw $e;
        }
    }

    public function isConfigured(): bool
    {
        return ! empty($this->apiKey);
    }
}

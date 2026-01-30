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

class GeminiService implements ImageGenerationServiceInterface
{
    use ImageCachingTrait;

    private string $apiKey;
    private string $apiUrl;
    private string $model;

    /**
     * Construct the GeminiService
     */
    public function __construct()
    {
        $this->apiKey = config('services.ai.gemini.api_key');
        $this->apiUrl = config('services.ai.gemini.images_api_url');
        $this->model = config('services.ai.gemini.images_model');
    }

    /**
     * Generate a vocabulary image
     * @param string $word
     * @param string $definition
     * @param string|null $existingImageUrl
     * @return array
     */
    public function generateVocabularyImage(
        string $word,
        string $definition,
        ?string $existingImageUrl = null
    ): array {
        Log::info('[GeminiService] Generating image for vocabulary', ['word' => $word]);

        if ($existingImageUrl && Storage::exists($this->getImagePath($existingImageUrl))) {
            Log::info('[GeminiService] Using cached image', ['word' => $word]);
            return [
                'url' => $existingImageUrl,
                'prompt' => '',
                'cached' => true,
            ];
        }

        $prompt = $this->generateImagePrompt($word, $definition);

        try {
            Log::info('[GeminiService] Calling Gemini images API', [
                'word' => $word,
            ]);

            $response = Http::acceptJson()
                ->timeout(30)
                ->post("{$this->apiUrl}/models/{$this->model}:generateContent?key={$this->apiKey}", [
                    'contents' => [
                        [
                            'role' => 'user',
                            'parts' => [
                                [
                                    'text' => $prompt,
                                ],
                            ],
                        ],
                    ],
                    'generationConfig' => [
                        'responseModalities' => ['IMAGE'],
                    ],
                ])
                ->throw(function (Response $response, RequestException $e) use ($word) {
                    Log::error('[GeminiService] Gemini API error', [
                        'status' => $response->status(),
                        'error' => $e->getMessage(),
                        'word' => $word,
                    ]);
                })
                ->json();

            $imageBase64 = data_get($response, 'candidates.0.content.parts.0.inlineData.data');
            Log::info('[GeminiService] Image base64', ['imageBase64' => $imageBase64]);

            if (! $imageBase64) {
                throw new Exception('No image base64 in Gemini API response');
            }

            $cachedUrl = $this->cacheImageBytesBase64($imageBase64, $word);

            return [
                'url' => $cachedUrl,
                'prompt' => $prompt,
                'cached' => false,
            ];
        } catch (Exception $e) {
            Log::error('[GeminiService] Error generating vocabulary image', [
                'word' => $word,
                'error' => $e->getMessage(),
            ]);

            if ($existingImageUrl) {
                Log::info('[GeminiService] Falling back to cached image', ['word' => $word]);
                return [
                    'url' => $existingImageUrl,
                    'prompt' => $prompt,
                    'cached' => true,
                ];
            }

            throw $e;
        }
    }

    /**
     * Check if the Gemini service is configured
     * @return bool
     */
    public function isConfigured(): bool
    {
        return ! empty($this->apiKey) && ! empty($this->apiUrl);
    }
}

<?php

namespace App\Services;

use App\Services\Contracts\ImageGenerationServiceInterface;
use App\Services\Traits\ImageCachingTrait;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class AIService
{
    use ImageCachingTrait;

    private string $provider;
    private ImageGenerationServiceInterface $imageService;

    /**
     * Construct the AIService
     * @param ImageGenerationServiceInterface $imageService
     */
    public function __construct(ImageGenerationServiceInterface $imageService)
    {
        $this->provider = config('services.ai.provider', 'openai');
        $this->imageService = $imageService;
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
        Log::info('[AIService] Generating image for vocabulary', [
            'word' => $word,
            'provider' => $this->provider,
        ]);

        if ($existingImageUrl && Storage::exists($this->getImagePath($existingImageUrl))) {
            Log::info('[AIService] Using cached image', ['word' => $word]);
            return [
                'url' => $existingImageUrl,
                'prompt' => '',
                'cached' => true,
            ];
        }

        return $this->imageService->generateVocabularyImage($word, $definition, $existingImageUrl);
    }

    /**
     * Check if the AI service is configured
     * @return bool
     */
    public function isConfigured(): bool
    {
        return $this->imageService->isConfigured();
    }
}

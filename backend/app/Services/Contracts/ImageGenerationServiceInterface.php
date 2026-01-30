<?php

namespace App\Services\Contracts;

interface ImageGenerationServiceInterface
{
    public function generateVocabularyImage(
        string $word,
        string $definition,
        ?string $existingImageUrl = null
    ): array;

    public function isConfigured(): bool;
}

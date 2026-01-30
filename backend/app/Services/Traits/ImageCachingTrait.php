<?php

namespace App\Services\Traits;

use Exception;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

trait ImageCachingTrait
{
    private string $storagePath = 'public/images';

    /**
     * Cache an image from a URL
     * @param string $imageUrl
     * @param string $word
     * @return string
     */
    protected function cacheImage(string $imageUrl, string $word, string $storagePath = 'public/images'): string
    {
        try {
            Log::info('[ImageCaching] Downloading and caching image', ['word' => $word]);

            $imageData = Http::timeout(30)->get($imageUrl)->body();
            $filename = $this->generateImageFilename($word);
            Storage::put($this->storagePath . '/' . $filename, $imageData);

            $cachedUrl = Storage::url($this->storagePath . '/' . $filename);
            Log::info('[ImageCaching] Image cached successfully', ['word' => $word, 'url' => $cachedUrl]);

            return $cachedUrl;
        } catch (Exception $e) {
            Log::error('[ImageCaching] Error caching image', [
                'word' => $word,
                'error' => $e->getMessage(),
            ]);

            return $imageUrl;
        }
    }

    /**
     * Cache image bytes in base64 format
     * @param string $imageBytesBase64
     * @param string $word
     * @return string
     */
    protected function cacheImageBytesBase64(string $imageBytesBase64, string $word): string
    {
        $bytes = base64_decode($imageBytesBase64, true);
        if ($bytes === false) {
            throw new Exception('Failed to decode base64 image bytes');
        }

        $filename = $this->generateImageFilename($word);
        Storage::put($this->storagePath . '/' . $filename, $bytes);

        return Storage::url($this->storagePath . '/' . $filename);
    }

    /**
     * Generate a unique filename for an image
     * @param string $word
     * @return string
     */
    protected function generateImageFilename(string $word): string
    {
        $sanitized = preg_replace('/[^a-zA-Z0-9_-]/', '_', strtolower($word));
        $timestamp = now()->format('YmdHis');
        $random = substr(md5($word . $timestamp), 0, 8);

        return "{$sanitized}_{$timestamp}_{$random}.png";
    }

    /**
     * Get the path to an image
     * @param string $url
     * @return string
     */
    protected function getImagePath(string $url): string
    {
        $filename = basename(parse_url($url, PHP_URL_PATH));
        return $this->storagePath . '/' . $filename;
    }

    /**
     * Generate a prompt for an image
     * @param string $word
     * @param string $definition
     * @return string
     */
    protected function generateImagePrompt(string $word, string $definition): string
    {
        $prompt = "A clear, educational illustration of the word '{$word}'. ";
        $prompt .= "The image should visually represent: {$definition}. ";
        $prompt .= "Style: clean, simple, educational illustration suitable for vocabulary learning. ";
        $prompt .= "Background: white or light colored. ";
        $prompt .= "No text or words in the image.";

        return $prompt;
    }
}

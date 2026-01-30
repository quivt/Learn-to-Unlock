<?php

namespace App\Services;

use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PixelService
{
    private string $pixelApiUrl;
    private string $pixelApiKey;

    /**
     * Construct the PixelService
     */
    public function __construct()
    {
        $this->pixelApiUrl = config('services.pixel.api_url');
        $this->pixelApiKey = config('services.pixel.api_key');
    }

    /**
     * Get a photo from a query
     * @param string $query
     * @return array|null
     */
    public function getPhotoFromQuery(string $query)
    {
        try {
            $response = Http::withHeaders([
                    'Authorization' => $this->pixelApiKey,
                ])
                ->get($this->pixelApiUrl, [
                    'query' => $query,
                    'orientation' => 'square',
                    'locale' => 'en-US',
                ])
                ->throw(function (Response $response, RequestException $e) use ($query) {
                    Log::error('[PixelService] Error getting photo from query', [
                        'status' => $response->status(),
                        'error' => $e->getMessage(),
                        'query' => $query,
                    ]);
                })
                ->json();

            return data_get($response, 'photos', []);
        } catch (\Exception $e) {
            Log::error('[PixelService] Error getting photo from query', ['error' => $e->getMessage()]);
            return null;
        }
    }
}

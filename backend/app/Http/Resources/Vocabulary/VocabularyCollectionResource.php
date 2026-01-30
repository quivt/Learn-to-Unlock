<?php

namespace App\Http\Resources\Vocabulary;

use App\Http\Resources\MetaPaginationResource;
use App\Http\Resources\Resource;
use App\Http\Resources\Topic\TopicResource;
use App\Models\Vocabulary;
use Illuminate\Contracts\Support\Arrayable;
use Illuminate\Http\Request;
use JsonSerializable;

class VocabularyCollectionResource extends Resource
{
    /**
     * VocabularyCollectionResource constructor.
     *
     * @param mixed $resource
     * @param int $code
     * @param string $message
     */
    public function __construct($resource, $code = 200, string $message = "Successful")
    {
        $pagination = [
            'total'        => $resource->total(),
            'count'        => $resource->count(),
            'per_page'     => $resource->perPage(),
            'current_page' => $resource->currentPage(),
            'total_pages'  => $resource->lastPage(),
        ];

        parent::__construct($resource, new MetaPaginationResource($code, $message, null, $pagination));
    }

    /**
     * Transform the resource into an array.
     *
     * @param Request $request
     * @return array|Arrayable|JsonSerializable
     */
    public function toArray($request)
    {
        return $this->resource->map(function (Vocabulary $vocabulary) {
            return VocabularyResource::make($vocabulary);
        })->toArray();
    }
}

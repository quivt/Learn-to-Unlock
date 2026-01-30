<?php

namespace App\Http\Resources\Vocabulary;

use App\Http\Resources\MetaResource;
use App\Http\Resources\Resource;
use App\Http\Resources\Topic\TopicResource;
use Illuminate\Contracts\Support\Arrayable;
use Illuminate\Http\Request;
use JsonSerializable;

class VocabularyResource extends Resource
{
    /**
     * VocabularyResource constructor.
     *
     * @param mixed|null $resource
     * @param int $code
     * @param string $message
     */
    public function __construct($resource = null, $code = 200, string $message = "Successful")
    {
        parent::__construct($resource, new MetaResource($code, $message, null));
    }

    /**
     * Transform the resource into an array.
     *
     * @param Request $request
     * @return array|Arrayable|JsonSerializable
     */
    public function toArray($request)
    {
        return [
            'id'              => $this->id,
            'word'            => $this->word,
            'definition'      => $this->definition,
            'definitionVi'    => $this->definition_vi,
            'exampleSentence' => $this->example_sentence,
            'pronunciation'   => $this->pronunciation,
            'difficulty'      => $this->difficulty,
            'topic'           => new TopicResource($this->whenLoaded('topic')),
            'imageUrl'        => $this->image_url,
            'createdAt'       => $this->created_at,
            'updatedAt'       => $this->updated_at,
        ];
    }
}

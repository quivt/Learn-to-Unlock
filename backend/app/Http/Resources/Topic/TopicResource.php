<?php

namespace App\Http\Resources\Topic;

use App\Http\Resources\MetaResource;
use App\Http\Resources\Resource;
use Illuminate\Contracts\Support\Arrayable;
use Illuminate\Http\Request;
use JsonSerializable;

class TopicResource extends Resource
{
    /**
     * TopicResource constructor.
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
            'name'            => $this->name,
            'slug'            => $this->slug,
            'description'     => $this->description,
            'icon'            => $this->icon,
            'difficulty'      => $this->difficulty,
            'vocabularyCount' => $this->whenCounted('vocabulary'),
            'createdAt'       => $this->created_at,
            'updatedAt'       => $this->updated_at,
        ];
    }
}

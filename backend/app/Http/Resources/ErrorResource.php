<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;

class ErrorResource extends Resource
{
    /**
     * @param int $code
     * @param string $message
     * @param mixed|null $errors
     * @param mixed|null $resource
     * @return array
     */
    public function __construct(int $code = 400, string $message = 'Bad request', mixed $errors = null, mixed $resource = null)
    {
        parent::__construct($resource, new MetaResource($code, $message, $errors));
    }

    /**
     * Transform the resource into an array.
     *
     * @param Request $request
     * @return array|\Illuminate\Contracts\Support\Arrayable|\JsonSerializable
     */
    public function toArray($request)
    {
        return parent::toArray($request);
    }

    public function toResponse($request)
    {
        return parent::toResponse($request)->setStatusCode($this->meta->code);
    }
}

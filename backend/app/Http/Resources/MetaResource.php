<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MetaResource extends JsonResource
{
    /**
     * @var int
     */
    public $code;

    /**
     * @var string
     */
    public $message;

    /**
     * @var array|null
     */
    public $errors;

    /**
     * MetaResource constructor.
     * @param int $code
     * @param string $message
     * @param mixed|null $errors
     */
    public function __construct(int $code, string $message, mixed $errors = null)
    {
        $this->code    = $code;
        $this->message = $message;
        $this->errors  = $errors;
        parent::__construct($errors);
    }

    /**
     * @param mixed $request
     * @param int $code
     * @param string $message
     * @param mixed|null $errors
     * @param mixed|null $pagination
     * @return array
     */
    public static function makeResponse($request, int $code, string $message, mixed $errors = null, mixed $pagination = null): array
    {
        $meta = new MetaPaginationResource($code, $message, $errors, $pagination);
        return $meta->toArray($request);
    }

    /**
     * Transform the resource into an array.
     *
     * @param Request $request
     * @return array
     */
    public function toArray($request): array
    {
        $arr = [
            "code"    => $this->code,
            "message" => $this->message,
        ];

        if ($this->errors !== null) {
            $arr['errors'] = $this->errors;
        }

        return $arr;
    }
}

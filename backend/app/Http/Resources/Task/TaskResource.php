<?php

namespace App\Http\Resources\Task;

use App\Http\Resources\MetaResource;
use App\Http\Resources\Resource;
use Illuminate\Contracts\Support\Arrayable;
use Illuminate\Http\Request;
use JsonSerializable;

class TaskResource extends Resource
{
    /**
     * TaskResource constructor.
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
        // Handle both array and object resources
        $task = is_array($this->resource) ? $this->resource : (array) $this->resource;

        return [
            'id'                    => data_get($task, 'id'),
            'wordId'                => data_get($task, 'wordId'),
            'word'                  => data_get($task, 'word'),
            'definition'            => data_get($task, 'definition'),
            'definitionVi'          => data_get($task, 'definitionVi'),
            'exampleSentence'       => data_get($task, 'exampleSentence'),
            'topic'                 => data_get($task, 'topic'),
            'topicName'             => data_get($task, 'topicName'),
            'difficulty'            => data_get($task, 'difficulty'),
            'taskType'              => data_get($task, 'taskType'),
            'correctAnswer'         => data_get($task, 'correctAnswer'),
            'caseSensitive'         => data_get($task, 'caseSensitive', false),
            'imageUrl'              => data_get($task, 'imageUrl'),
            'multipleChoiceOptions' => data_get($task, 'multipleChoiceOptions'),
            'correctAnswerIndex'    => data_get($task, 'correctAnswerIndex'),
            'createdAt'             => data_get($task, 'createdAt'),
        ];
    }
}

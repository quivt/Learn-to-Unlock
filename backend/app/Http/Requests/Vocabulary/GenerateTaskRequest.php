<?php

namespace App\Http\Requests\Vocabulary;

use Illuminate\Foundation\Http\FormRequest;

class GenerateTaskRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'topics'         => 'bail|required|array|min:1',
            'topics.*'       => 'bail|string',
            'difficulty'     => 'bail|nullable|in:beginner,intermediate,advanced',
            'taskType'       => 'bail|nullable|in:text-input,image-recognition,random',
            'excludeWords'   => 'bail|nullable|array|max:100',
            'excludeWords.*' => 'bail|string',
        ];
    }
}

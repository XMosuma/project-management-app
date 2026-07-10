<?php

namespace App\Http\Requests\BoardList;

use Illuminate\Foundation\Http\FormRequest;

class ReorderListRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // checked via BoardListPolicy in the controller
    }

    public function rules(): array
    {
        return [
            'position' => ['required', 'integer', 'min:0'],
        ];
    }
}
<?php

namespace App\Http\Requests\Card;

use Illuminate\Foundation\Http\FormRequest;

class MoveCardRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // checked via CardPolicy in the controller
    }

    public function rules(): array
    {
        return [
            'list_id' => ['required', 'integer', 'exists:lists,id'],
            'position' => ['required', 'integer', 'min:0'],
        ];
    }
}
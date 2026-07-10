<?php

namespace App\Http\Requests\Card;

use Illuminate\Foundation\Http\FormRequest;

class AttachLabelsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // checked via CardPolicy in the controller
    }

    public function rules(): array
    {
        return [
            'label_ids' => ['required', 'array', 'min:1'],
            'label_ids.*' => ['integer', 'exists:labels,id'],
        ];
    }
}
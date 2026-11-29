<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class DocumentType extends Model
{
    protected $fillable = ['name', 'verification_rules'];

    protected function casts(): array
    {
        return [
            'verification_rules' => 'array',
        ];
    }
}

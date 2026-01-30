<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Vocabulary extends Model
{
    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'vocabulary';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<string>
     */
    protected $fillable = [
        'topic_id',
        'word',
        'definition',
        'definition_vi',
        'example_sentence',
        'difficulty',
        'image_url',
        'image_prompt',
        'cached_at',
        'multiple_choice_options',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'multiple_choice_options' => 'array',
        'cached_at' => 'datetime',
        'last_used_at' => 'datetime',
    ];

    /**
     * @return BelongsTo
     */
    public function topic(): BelongsTo
    {
        return $this->belongsTo(Topic::class);
    }

    /**
     * Mark the vocabulary as used.
     *
     * @return void
     */
    public function markAsUsed(): void
    {
        $this->increment('usage_count');
        $this->update(['last_used_at' => now()]);
    }

    /**
     * Get the image URL.
     *
     * @return Attribute
     */
    public function imageUrl(): Attribute
    {
        return Attribute::make(
            get: fn ($value) => Str::isUrl($value) ? $value : ($value ? asset($value) : null),
        );
    }
}

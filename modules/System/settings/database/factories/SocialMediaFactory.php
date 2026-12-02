<?php

namespace Modules\System\Settings\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\System\Settings\App\Models\SocialMedia;

class SocialMediaFactory extends Factory
{
    protected $model = SocialMedia::class;

    public function definition(): array
    {
        $platforms = ['facebook', 'twitter', 'instagram', 'youtube', 'linkedin', 'telegram', 'whatsapp', 'tiktok'];
        $platform = $this->faker->randomElement($platforms);

        return [
            'platform' => $platform,
            'url' => $this->faker->url(),
            'icon' => $platform,
            'is_active' => $this->faker->boolean(80),
            'sort_order' => $this->faker->numberBetween(0, 100),
        ];
    }
}

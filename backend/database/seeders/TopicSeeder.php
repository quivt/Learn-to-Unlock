<?php

namespace Database\Seeders;

use App\Models\Topic;
use Illuminate\Database\Seeder;

class TopicSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $topics = [
            ['name' => 'General Vocabulary', 'slug' => 'general', 'difficulty' => 'beginner', 'icon' => '📚', 'description' => 'Common everyday English vocabulary'],
            ['name' => 'Business & Finance', 'slug' => 'business', 'difficulty' => 'intermediate', 'icon' => '💼', 'description' => 'Vocabulary related to business, finance, and professional settings'],
            ['name' => 'Technology & Computing', 'slug' => 'technology', 'difficulty' => 'intermediate', 'icon' => '💻', 'description' => 'Technical vocabulary for IT, programming, and computing'],
            ['name' => 'Science & Nature', 'slug' => 'science', 'difficulty' => 'intermediate', 'icon' => '🔬', 'description' => 'Scientific terms and nature-related vocabulary'],
            ['name' => 'Travel & Geography', 'slug' => 'travel', 'difficulty' => 'beginner', 'icon' => '✈️', 'description' => 'Travel-related vocabulary and geographical terms'],
            ['name' => 'Health & Medicine', 'slug' => 'health', 'difficulty' => 'advanced', 'icon' => '🏥', 'description' => 'Medical terminology and health-related vocabulary'],
            ['name' => 'Education & Academia', 'slug' => 'education', 'difficulty' => 'intermediate', 'icon' => '🎓', 'description' => 'Academic and educational vocabulary'],
            ['name' => 'Daily Life & Hobbies', 'slug' => 'daily-life', 'difficulty' => 'beginner', 'icon' => '🏠', 'description' => 'Everyday activities and common hobbies'],
            ['name' => 'Arts & Culture', 'slug' => 'arts', 'difficulty' => 'intermediate', 'icon' => '🎨', 'description' => 'Art, culture, and creative vocabulary'],
            ['name' => 'Law & Government', 'slug' => 'law', 'difficulty' => 'advanced', 'icon' => '⚖️', 'description' => 'Legal and governmental terminology'],
            ['name' => 'Career & Jobs', 'slug' => 'career', 'difficulty' => 'intermediate', 'icon' => '🧑‍💼', 'description' => 'Workplace communication, job hunting, and career development vocabulary'],
            ['name' => 'Food & Cooking', 'slug' => 'food', 'difficulty' => 'beginner', 'icon' => '🍽️', 'description' => 'Food, ingredients, cooking methods, and restaurant vocabulary'],
            ['name' => 'Sports & Fitness', 'slug' => 'sports', 'difficulty' => 'beginner', 'icon' => '⚽', 'description' => 'Sports, exercise, and healthy lifestyle vocabulary'],
            ['name' => 'Entertainment & Media', 'slug' => 'entertainment', 'difficulty' => 'intermediate', 'icon' => '🎬', 'description' => 'Movies, music, social media, and entertainment vocabulary'],
        ];

        foreach ($topics as $topic) {
            Topic::create($topic);
        }
    }
}

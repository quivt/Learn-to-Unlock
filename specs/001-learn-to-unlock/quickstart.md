# Quickstart Guide

**Feature:** Learn to Unlock - English Vocabulary Extension  
**Tech Stack:** Manifest V3, Vue 3, TypeScript, Vite, Tailwind CSS, Laravel 11, SQLite  
**Last Updated:** 2026-01-22

---

## Overview

This guide will help you set up the development environment and start building the Learn to Unlock extension. The project consists of two main parts:
1. **Browser Extension** (Frontend) - Vue 3 + Vite + TypeScript
2. **API Backend** - Laravel 11 + SQLite

---

## Prerequisites

### Required Software

- **Node.js 18+** - [Download](https://nodejs.org/)
- **npm 9+** (comes with Node.js)
- **PHP 8.2+** - [Download](https://www.php.net/downloads)
- **Composer 2+** - [Download](https://getcomposer.org/download/)
- **Chrome Browser 88+** - For extension development and testing
- **Git** - Version control

### Optional Tools

- **VS Code** - Recommended IDE with extensions:
  - Volar (Vue Language Features)
  - ESLint
  - Tailwind CSS IntelliSense
  - PHP Intelephense
- **Postman** or **Insomnia** - For API testing
- **SQLite Browser** - For database inspection

---

## Project Structure

```
learn-to-unlock/
├── extension/                    # Browser extension (Vue 3 + Vite)
│   ├── src/
│   │   ├── background/          # Service worker
│   │   ├── content/             # Content scripts (overlay)
│   │   ├── pages/               # Extension pages (options, history, stats)
│   │   ├── components/          # Shared Vue components
│   │   ├── api/                 # API client
│   │   ├── utils/               # Utility functions
│   │   └── assets/              # Images, icons, styles
│   ├── public/                  # Static assets
│   ├── manifest.json            # Extension manifest (Manifest V3)
│   ├── vite.config.ts           # Vite configuration
│   ├── tailwind.config.js       # Tailwind CSS configuration
│   └── package.json
│
├── backend/                     # Laravel 11 API
│   ├── app/
│   │   ├── Http/Controllers/   # API controllers
│   │   ├── Models/             # Eloquent models
│   │   └── Services/           # Business logic (AI service)
│   ├── database/
│   │   ├── migrations/         # Database schema
│   │   ├── seeders/            # Seed data (vocabulary)
│   │   └── database.sqlite     # SQLite database file
│   ├── routes/
│   │   └── api.php             # API routes
│   ├── .env                    # Environment variables
│   └── composer.json
│
└── specs/                       # Documentation
    └── 001-learn-to-unlock/
        ├── spec.md
        ├── plan.md
        ├── data-model.md
        ├── research.md
        └── contracts/
```

---

## Part 1: Backend Setup (Laravel API)

### Step 1: Initialize Laravel Project

```bash
# Create backend directory
mkdir -p backend
cd backend

# Create new Laravel project
composer create-project laravel/laravel:^11.0 .

# Or if already initialized, just install dependencies
composer install
```

### Step 2: Configure Environment

```bash
# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate
```

Edit `.env` file:

```env
APP_NAME="Learn to Unlock API"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

# Database Configuration (SQLite)
DB_CONNECTION=sqlite
# DB_DATABASE=/absolute/path/to/database.sqlite

# CORS Configuration
CORS_ALLOWED_ORIGINS=chrome-extension://*

# AI Service Configuration (OpenAI)
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_ORGANIZATION=your_org_id_here # Optional

# AI Service Configuration (Gemini - Fallback)
GEMINI_API_KEY=your_gemini_api_key_here # Optional

# Rate Limiting
API_RATE_LIMIT=100  # Requests per minute
```

### Step 3: Create SQLite Database

```bash
# Create database file
touch database/database.sqlite

# Verify file exists
ls -la database/database.sqlite
```

### Step 4: Create Database Schema

Create migration for topics table:

```bash
php artisan make:migration create_topics_table
```

Edit `database/migrations/xxxx_create_topics_table.php`:

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('topics', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('slug', 100)->unique();
            $table->text('description')->nullable();
            $table->string('difficulty', 20)->default('beginner');
            $table->string('icon', 50)->nullable();
            $table->integer('word_count')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('topics');
    }
};
```

Create migration for vocabulary table:

```bash
php artisan make:migration create_vocabulary_table
```

Edit `database/migrations/xxxx_create_vocabulary_table.php`:

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vocabulary', function (Blueprint $table) {
            $table->id();
            $table->foreignId('topic_id')->constrained()->onDelete('cascade');
            $table->string('word');
            $table->text('definition');
            $table->text('example_sentence');
            $table->string('difficulty', 20)->default('beginner');
            $table->text('image_url')->nullable();
            $table->text('image_prompt')->nullable();
            $table->timestamp('cached_at')->nullable();
            $table->json('multiple_choice_options')->nullable();
            $table->integer('usage_count')->default(0);
            $table->timestamp('last_used_at')->nullable();
            $table->timestamps();

            $table->index('topic_id');
            $table->index('difficulty');
            $table->index('word');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vocabulary');
    }
};
```

Run migrations:

```bash
php artisan migrate
```

### Step 5: Create Models

```bash
php artisan make:model Topic
php artisan make:model Vocabulary
```

Edit `app/Models/Topic.php`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Topic extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'description',
        'difficulty',
        'icon',
        'word_count',
    ];

    public function vocabulary(): HasMany
    {
        return $this->hasMany(Vocabulary::class);
    }
}
```

Edit `app/Models/Vocabulary.php`:

```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Vocabulary extends Model
{
    protected $fillable = [
        'topic_id',
        'word',
        'definition',
        'example_sentence',
        'difficulty',
        'image_url',
        'image_prompt',
        'cached_at',
        'multiple_choice_options',
    ];

    protected $casts = [
        'multiple_choice_options' => 'array',
        'cached_at' => 'datetime',
        'last_used_at' => 'datetime',
    ];

    public function topic(): BelongsTo
    {
        return $this->belongsTo(Topic::class);
    }

    public function markAsUsed(): void
    {
        $this->increment('usage_count');
        $this->update(['last_used_at' => now()]);
    }
}
```

### Step 6: Seed Initial Data

```bash
php artisan make:seeder TopicSeeder
php artisan make:seeder VocabularySeeder
```

Edit `database/seeders/TopicSeeder.php`:

```php
<?php

namespace Database\Seeders;

use App\Models\Topic;
use Illuminate\Database\Seeder;

class TopicSeeder extends Seeder
{
    public function run(): void
    {
        $topics = [
            ['name' => 'General Vocabulary', 'slug' => 'general', 'difficulty' => 'beginner', 'icon' => '📚'],
            ['name' => 'Business & Finance', 'slug' => 'business', 'difficulty' => 'intermediate', 'icon' => '💼'],
            ['name' => 'Technology & Computing', 'slug' => 'technology', 'difficulty' => 'intermediate', 'icon' => '💻'],
            ['name' => 'Science & Nature', 'slug' => 'science', 'difficulty' => 'intermediate', 'icon' => '🔬'],
            ['name' => 'Travel & Geography', 'slug' => 'travel', 'difficulty' => 'beginner', 'icon' => '✈️'],
            ['name' => 'Health & Medicine', 'slug' => 'health', 'difficulty' => 'advanced', 'icon' => '🏥'],
            ['name' => 'Education & Academia', 'slug' => 'education', 'difficulty' => 'intermediate', 'icon' => '🎓'],
            ['name' => 'Daily Life & Hobbies', 'slug' => 'daily-life', 'difficulty' => 'beginner', 'icon' => '🏠'],
            ['name' => 'Arts & Culture', 'slug' => 'arts', 'difficulty' => 'intermediate', 'icon' => '🎨'],
            ['name' => 'Law & Government', 'slug' => 'law', 'difficulty' => 'advanced', 'icon' => '⚖️'],
        ];

        foreach ($topics as $topic) {
            Topic::create($topic);
        }
    }
}
```

Edit `database/seeders/VocabularySeeder.php` (add sample words):

```php
<?php

namespace Database\Seeders;

use App\Models\Topic;
use App\Models\Vocabulary;
use Illuminate\Database\Seeder;

class VocabularySeeder extends Seeder
{
    public function run(): void
    {
        // Sample vocabulary - add 1000+ words in production
        $words = [
            [
                'topic_slug' => 'general',
                'word' => 'Serendipity',
                'definition' => 'The occurrence of finding valuable or pleasant things by chance',
                'example_sentence' => 'Finding that rare book was pure serendipity.',
                'difficulty' => 'intermediate',
            ],
            [
                'topic_slug' => 'business',
                'word' => 'Synergy',
                'definition' => 'The interaction of elements that produces a combined effect greater than the sum of their separate effects',
                'example_sentence' => 'The merger created synergy between the two companies.',
                'difficulty' => 'intermediate',
            ],
            // Add more words here...
        ];

        foreach ($words as $wordData) {
            $topic = Topic::where('slug', $wordData['topic_slug'])->first();
            if ($topic) {
                Vocabulary::create([
                    'topic_id' => $topic->id,
                    'word' => $wordData['word'],
                    'definition' => $wordData['definition'],
                    'example_sentence' => $wordData['example_sentence'],
                    'difficulty' => $wordData['difficulty'],
                ]);
                $topic->increment('word_count');
            }
        }
    }
}
```

Run seeders:

```bash
php artisan db:seed --class=TopicSeeder
php artisan db:seed --class=VocabularySeeder
```

### Step 7: Create API Controllers

```bash
php artisan make:controller Api/VocabularyController
php artisan make:controller Api/TopicController
```

Edit `routes/api.php`:

```php
<?php

use App\Http\Controllers\Api\TopicController;
use App\Http\Controllers\Api\VocabularyController;
use Illuminate\Support\Facades\Route;

// Health check
Route::get('/health', function () {
    return response()->json([
        'status' => 'healthy',
        'version' => '1.0.0',
        'timestamp' => now()->toIso8601String(),
    ]);
});

// Topics
Route::get('/topics', [TopicController::class, 'index']);
Route::get('/topics/{slug}', [TopicController::class, 'show']);

// Vocabulary
Route::get('/vocabulary', [VocabularyController::class, 'index']);
Route::get('/vocabulary/{id}', [VocabularyController::class, 'show']);

// Task generation
Route::post('/tasks/generate', [VocabularyController::class, 'generateTask']);
```

### Step 8: Configure CORS

Edit `config/cors.php`:

```php
return [
    'paths' => ['api/*'],
    'allowed_methods' => ['*'],
    'allowed_origins' => [
        'chrome-extension://*',  // Allow all Chrome extensions
        'http://localhost:3000', // Vite dev server
    ],
    'allowed_origins_patterns' => [
        '/^chrome-extension:\/\/[a-z]+$/',
    ],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];
```

### Step 9: Start Development Server

```bash
php artisan serve

# Server starts at http://localhost:8000
# Test health endpoint: http://localhost:8000/api/health
```

---

## Part 2: Extension Setup (Vue 3 + Vite)

### Step 1: Initialize Vite Project

```bash
# Navigate to project root
cd ..

# Create extension directory
npm create vite@latest extension -- --template vue-ts

cd extension
```

### Step 2: Install Dependencies

```bash
# Core dependencies
npm install

# Extension-specific dependencies
npm install @crxjs/vite-plugin
npm install -D webextension-polyfill @types/webextension-polyfill

# UI dependencies
npm install vue-router
npm install chart.js vue-chartjs
npm install date-fns
npm install dexie

# HTTP client
npm install axios

# Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

### Step 3: Configure Vite

Create `vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { crx } from '@crxjs/vite-plugin'
import manifest from './manifest.json'

export default defineConfig({
  plugins: [
    vue(),
    crx({ manifest }),
  ],
  build: {
    rollupOptions: {
      input: {
        options: 'src/pages/options/index.html',
        history: 'src/pages/history/index.html',
        statistics: 'src/pages/statistics/index.html',
      },
    },
  },
  server: {
    port: 3000,
    strictPort: true,
    hmr: {
      port: 3000,
    },
  },
})
```

### Step 4: Configure Tailwind CSS

Edit `tailwind.config.js`:

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          // ... add full palette
          900: '#1e3a8a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
```

Create `src/assets/main.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom styles */
@layer base {
  body {
    @apply font-sans antialiased;
  }
}

@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors;
  }
}
```

### Step 5: Create Manifest

Create `manifest.json`:

```json
{
  "manifest_version": 3,
  "name": "Learn to Unlock",
  "version": "1.0.0",
  "description": "Learn English vocabulary while browsing the web",
  
  "permissions": [
    "storage",
    "alarms",
    "tabs",
    "activeTab",
    "webNavigation"
  ],
  
  "host_permissions": [
    "<all_urls>"
  ],
  
  "background": {
    "service_worker": "src/background/service-worker.ts",
    "type": "module"
  },
  
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["src/content/index.ts"],
      "run_at": "document_idle"
    }
  ],
  
  "action": {
    "default_popup": "src/popup/index.html",
    "default_icon": {
      "16": "icons/icon-16.png",
      "32": "icons/icon-32.png",
      "48": "icons/icon-48.png",
      "128": "icons/icon-128.png"
    }
  },
  
  "options_page": "src/pages/options/index.html",
  
  "icons": {
    "16": "icons/icon-16.png",
    "32": "icons/icon-32.png",
    "48": "icons/icon-48.png",
    "128": "icons/icon-128.png"
  }
}
```

### Step 6: Create Basic Project Structure

```bash
# Create directory structure
mkdir -p src/{background,content,pages/{options,history,statistics},components,api,utils,assets}

# Create placeholder files
touch src/background/service-worker.ts
touch src/content/index.ts
touch src/content/App.vue
touch src/api/client.ts
touch src/utils/storage.ts
```

Create `src/api/client.ts`:

```typescript
import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export default apiClient
```

Create `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

### Step 7: Start Development

```bash
# Start Vite dev server
npm run dev

# The extension will be built in dist/ folder
```

### Step 8: Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `dist/` folder from your extension directory
5. Extension should now be loaded and active

---

## Development Workflow

### Running Both Backend and Extension

**Terminal 1 - Backend:**
```bash
cd backend
php artisan serve
# Server at http://localhost:8000
```

**Terminal 2 - Extension:**
```bash
cd extension
npm run dev
# Vite at http://localhost:3000
# Watch dist/ folder for changes
```

**Terminal 3 - Extension Reload:**
```bash
# After code changes, reload extension in Chrome:
# 1. Go to chrome://extensions/
# 2. Click reload icon on Learn to Unlock extension
# Or use extension auto-reload tools
```

### Hot Module Replacement (HMR)

- **Extension Pages** (options, history, statistics): HMR works automatically
- **Content Script**: Requires extension reload in Chrome
- **Service Worker**: Requires extension reload in Chrome

---

## Testing the Integration

### Test Backend API

```bash
# Test health endpoint
curl http://localhost:8000/api/health

# Test topics endpoint
curl http://localhost:8000/api/topics

# Test task generation
curl -X POST http://localhost:8000/api/tasks/generate \
  -H "Content-Type: application/json" \
  -d '{"topics":["general"],"difficulty":"intermediate"}'
```

### Test Extension

1. **Service Worker:**
   - Go to `chrome://extensions/`
   - Click "Inspect views: service worker" under Learn to Unlock
   - Check console for logs

2. **Content Script:**
   - Navigate to any website
   - Right-click → Inspect → Console
   - Look for extension logs

3. **Options Page:**
   - Right-click extension icon → Options
   - Test settings changes

---

## Common Issues & Solutions

### Issue: CORS Error

**Solution:** Ensure Laravel CORS is configured correctly:
```bash
php artisan config:clear
# Check config/cors.php includes chrome-extension://
```

### Issue: Extension Not Loading

**Solution:** 
- Check manifest.json syntax
- Verify dist/ folder has all built files
- Check Chrome DevTools console for errors

### Issue: SQLite Database Not Found

**Solution:**
```bash
cd backend
touch database/database.sqlite
php artisan migrate:fresh --seed
```

### Issue: Vite HMR Not Working

**Solution:**
```bash
# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

### Issue: TypeScript Errors

**Solution:**
```bash
# Install missing types
npm install -D @types/chrome @types/node
```

---

## Next Steps

1. **Implement Service Worker Logic:** Trigger detection, alarms, message passing
2. **Build Overlay Component:** Vue 3 overlay with shadow DOM
3. **Create Settings Page:** Topic selection, trigger config
4. **Implement History Storage:** IndexedDB with Dexie.js
5. **Integrate AI Services:** OpenAI API for task generation
6. **Add Statistics Dashboard:** Chart.js visualizations

---

## Additional Resources

- [Vite Documentation](https://vitejs.dev/)
- [Vue 3 Documentation](https://vuejs.org/)
- [Chrome Extensions Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)
- [Laravel 11 Documentation](https://laravel.com/docs/11.x)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [CRXJS Vite Plugin](https://crxjs.dev/vite-plugin/)

---

**Setup Complete!** 🎉

You now have a fully configured development environment for building the Learn to Unlock extension.

**Last Updated:** 2026-01-22

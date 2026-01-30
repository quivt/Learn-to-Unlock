# Learn to Unlock

A browser extension that transforms web browsing into active English vocabulary learning. The extension intercepts your browsing sessions with mandatory vocabulary learning tasks, helping you build English skills while developing more mindful browsing habits.

---

## Features / Tính năng

### Core Features / Tính năng chính

- **Full-Screen Learning Overlay**: Displays non-dismissible vocabulary tasks that must be completed before accessing websites

- **AI-Generated Vocabulary Tasks**: Two task types:
  - Text Input: Type the correct word based on definition/context
  - Image Recognition: Identify vocabulary from AI-generated images

- **Topic Selection**: Choose from multiple vocabulary topics (Business, Technology, Travel, Science, etc.)

- **Learning History**: Track all learned words with performance metrics

- **Configurable Triggers**: Set when learning tasks appear (time-based or page-count based)

- **Website Whitelist**: Exempt specific websites from interruptions

---

## Tech Stack

- **Frontend (Extension)**: Vue 3, TypeScript, Vite, Tailwind CSS, Manifest V3
- **Backend (API)**: Laravel 11, PHP 8.2+, SQLite
- **AI Services**: OpenAI / Google Gemini for vocabulary and image generation

---

## Prerequisites

- **Node.js 18+** and **npm 9+**
- **PHP 8.2+** and **Composer 2+**
- **Chrome Browser 88+** (for extension development)
- **Git**

---

## Setup Instructions

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install PHP dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate
```

**Configure `.env` file

```env
APP_NAME="Learn to Unlock API"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

# Database (SQLite)
DB_CONNECTION=sqlite

# AI Service Configuration
OPENAI_API_KEY=your_openai_api_key_here
# OR
GEMINI_API_KEY=your_gemini_api_key_here

# Optional: Pexels API for image fallback
PIXEL_API_KEY=your_pexels_api_key_here
```

**Setup Database

```bash
# Create SQLite database
touch database/database.sqlite

# Run migrations
php artisan migrate

# Seed initial data (topics and vocabulary)
php artisan db:seed
```

**Start Backend Server

```bash
php artisan serve
# Server runs at http://localhost:8000
```

### 2. Extension Setup

```bash
# Navigate to extension directory
cd extension

# Install Node.js dependencies
npm install
```

**Configure API URL

Create `.env` file in `extension/` directory:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

**Build Extension

```bash
# Development build
npm run dev

# Production build
npm run build
```

### 3. Load Extension in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the `extension/dist/` folder
5. Extension is now loaded and active

---

## Development Workflow

**Terminal 1 - Backend:**
```bash
cd backend
php artisan serve
```

**Terminal 2 - Extension:**
```bash
cd extension
npm run dev
```

**After making changes
- Reload the extension in Chrome (`chrome://extensions/` → click reload icon)

---

## Project Structure

```
learn-to-unlock/
├── backend/              # Laravel API
│   ├── app/
│   │   ├── Http/Controllers/    # API controllers
│   │   ├── Models/              # Eloquent models
│   │   └── Services/            # Business logic (AI services)
│   ├── database/
│   │   ├── migrations/          # Database schema
│   │   └── seeders/             # Seed data
│   └── routes/api.php            # API routes
│
├── extension/            # Browser extension (Vue 3)
│   ├── src/
│   │   ├── background/          # Service worker
│   │   ├── content/             # Content scripts (overlay)
│   │   ├── pages/               # Extension pages
│   │   └── components/          # Vue components
│   └── manifest.json            # Extension manifest
│
└── specs/                # Documentation
    └── 001-learn-to-unlock/
```

# Technical Research & Decisions

**Feature:** Learn to Unlock - English Vocabulary Extension  
**Created:** 2026-01-22  
**Status:** Approved

---

## Overview

This document records technology choices, architectural decisions, and rationale for the Learn to Unlock extension implementation. All decisions align with user requirements: Manifest V3, Vue 3, TypeScript, Vite, Tailwind CSS, Laravel 11 backend with SQLite.

---

## Technology Stack

### Frontend (Browser Extension)

#### 1. Build System: Vite + CRXJS

**Decision:** Use Vite with CRXJS Vite Plugin

**Rationale:**
- **Vite** provides lightning-fast HMR (Hot Module Replacement) for development
- **CRXJS** is the official Vite plugin for Chrome extensions with Manifest V3 support
- Automatic manifest generation and asset handling
- Built-in support for multiple entry points (service worker, content scripts, pages)
- Tree-shaking and code splitting out of the box
- TypeScript support without additional configuration

**Alternatives Considered:**
- **Webpack + CRX Webpack Plugin:** More mature but slower build times, complex configuration
- **Rollup:** Good for libraries but less suited for multi-page applications
- **Plasmo Framework:** Opinionated framework, less flexibility for custom architecture

**Implementation Notes:**
```typescript
// vite.config.ts structure
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { crx } from '@crxjs/vite-plugin'
import manifest from './manifest.json'

export default defineConfig({
  plugins: [vue(), crx({ manifest })],
  build: {
    rollupOptions: {
      input: {
        options: 'src/pages/options/index.html',
        history: 'src/pages/history/index.html',
        statistics: 'src/pages/statistics/index.html',
      }
    }
  }
})
```

---

#### 2. UI Framework: Vue 3 with Composition API

**Decision:** Vue 3 using Composition API exclusively

**Rationale:**
- **Composition API** provides better TypeScript inference and code organization
- **Performance:** Vue 3 is ~2x faster than Vue 2 with smaller bundle size
- **Tree-shaking:** Unused features are eliminated in production build
- **Reactivity:** Proxy-based reactivity is more efficient than Vue 2's Object.defineProperty
- **Script Setup:** Reduces boilerplate code significantly

**Alternatives Considered:**
- **React:** Larger bundle size, requires additional libraries for state management
- **Svelte:** Excellent performance but less mature ecosystem, steeper learning curve
- **Vanilla JS:** More performant but harder to maintain, no reactivity system

**Best Practices:**
```vue
<script setup lang="ts">
// Use Composition API with <script setup> for cleaner code
import { ref, computed, onMounted } from 'vue'

const taskData = ref<VocabularyTask | null>(null)
const isCorrect = computed(() => userInput.value === taskData.value?.correctAnswer)

onMounted(async () => {
  taskData.value = await fetchTask()
})
</script>
```

---

#### 3. Styling: Tailwind CSS v3

**Decision:** Tailwind CSS with JIT (Just-In-Time) compiler

**Rationale:**
- **Utility-first approach** enables rapid UI development
- **Design system enforcement:** Consistent spacing, colors, typography through config
- **Dark mode:** Built-in `dark:` variant for easy theme switching
- **PurgeCSS integration:** Removes unused styles automatically
- **JIT mode:** Generates styles on-demand, faster builds, smaller output
- **No CSS conflicts:** Utility classes prevent specificity wars

**Configuration:**
```javascript
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{vue,js,ts,html}'],
  darkMode: 'class', // Manual dark mode toggle
  theme: {
    extend: {
      colors: {
        primary: { /* brand colors */ },
        accent: { /* accent colors */ },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
}
```

**Alternatives Considered:**
- **CSS Modules:** More boilerplate, harder to enforce design system
- **Styled Components:** Adds runtime overhead, larger bundle size
- **Bootstrap:** Less customizable, heavier framework

---

#### 4. Content Script Isolation: Shadow DOM

**Decision:** Use Shadow DOM for overlay style isolation

**Rationale:**
- **Style Encapsulation:** Extension styles won't conflict with website styles
- **Security:** Prevents website scripts from accessing overlay internals
- **Predictable Rendering:** Overlay looks consistent across all websites
- **Native Browser API:** No additional dependencies

**Implementation Pattern:**
```typescript
// Content script entry point
const shadowHost = document.createElement('div')
shadowHost.id = 'learn-to-unlock-overlay'
document.body.appendChild(shadowHost)

const shadowRoot = shadowHost.attachShadow({ mode: 'closed' })
const app = document.createElement('div')
shadowRoot.appendChild(app)

// Mount Vue app inside shadow root
createApp(OverlayApp).mount(app)
```

**Challenge:** Tailwind styles need to be injected into shadow DOM
**Solution:** Use Vite's `?inline` import to get CSS as string, inject manually

---

### Backend (API Server)

#### 5. Backend Framework: Laravel 11

**Decision:** Laravel 11 with API-only configuration

**Rationale:**
- **User Requirement:** Explicitly specified Laravel 11
- **Rapid Development:** Eloquent ORM, migrations, seeders for fast database setup
- **Built-in Features:** CORS middleware, rate limiting, API resources
- **Community:** Large ecosystem, extensive documentation
- **AI Integration:** Easy to integrate with OpenAI/Gemini SDKs via Composer packages

**API Structure:**
```
backend/
├── app/
│   ├── Http/Controllers/
│   │   ├── VocabularyController.php
│   │   └── TopicController.php
│   ├── Models/
│   │   ├── Vocabulary.php
│   │   └── Topic.php
│   └── Services/
│       └── AIService.php
├── database/
│   ├── migrations/
│   └── seeders/
└── routes/
    └── api.php
```

**Alternatives Considered:**
- **Express.js (Node):** Would keep tech stack unified (TS/JS) but user specified Laravel
- **FastAPI (Python):** Excellent for AI/ML integration but different language
- **Django:** Heavier framework, more opinionated

---

#### 6. Database: SQLite

**Decision:** SQLite with Laravel's built-in driver

**Rationale:**
- **User Requirement:** Explicitly specified SQLite
- **Zero Configuration:** Single file database, no server setup
- **Sufficient for Use Case:** Vocabulary is read-heavy with infrequent writes
- **Portability:** Easy to backup and migrate
- **Cost-Effective:** No database hosting fees

**Schema Design:**
```sql
-- topics table
CREATE TABLE topics (
  id INTEGER PRIMARY KEY,
  name VARCHAR(100),
  slug VARCHAR(100) UNIQUE,
  difficulty VARCHAR(20),
  description TEXT
);

-- vocabulary table
CREATE TABLE vocabulary (
  id INTEGER PRIMARY KEY,
  topic_id INTEGER,
  word VARCHAR(255),
  definition TEXT,
  example_sentence TEXT,
  difficulty VARCHAR(20),
  image_url TEXT,
  cached_at DATETIME,
  FOREIGN KEY (topic_id) REFERENCES topics(id)
);
```

**Limitations & Mitigations:**
- **Concurrency:** SQLite handles low concurrent writes well; not an issue for vocabulary generation
- **Scalability:** If traffic grows, migration path to PostgreSQL is straightforward
- **Full-Text Search:** Use SQLite FTS5 extension for vocabulary search

---

#### 7. AI Service Integration

**Decision:** OpenAI GPT-4 for text, DALL-E 3 for images (with fallback to Gemini)

**Rationale:**
- **GPT-4 Advantages:**
  - Superior vocabulary generation quality
  - Strong context understanding for example sentences
  - Reliable JSON output formatting
  - Multi-language support (future expansion)

- **DALL-E 3 Advantages:**
  - High-quality image generation
  - Better prompt adherence than DALL-E 2
  - 1024x1024 resolution sufficient for learning tasks

- **Gemini as Fallback:**
  - Google's Gemini offers competitive pricing
  - Multimodal capabilities (text + image in one API)
  - Lower latency for users in Asia

**Cost Optimization:**
```php
// Cache generated content aggressively
class VocabularyService {
  public function generateTask(string $topic): array {
    // Check cache first
    $cached = Vocabulary::where('topic', $topic)
                        ->whereNotNull('image_url')
                        ->inRandomOrder()
                        ->first();
    
    if ($cached) return $cached->toArray();
    
    // Generate new content only if cache miss
    return $this->aiService->generate($topic);
  }
}
```

**API Rate Limiting:**
- Implement token bucket algorithm in Laravel
- Limit: 100 requests per minute per extension instance
- Burst allowance: 10 requests

---

### Extension-Specific Decisions

#### 8. Manifest V3 Service Worker

**Decision:** Use Service Worker with chrome.alarms for triggers

**Rationale:**
- **Manifest V3 Requirement:** Background pages deprecated, must use service workers
- **Event-Driven:** Service worker activates on-demand, saving resources
- **chrome.alarms API:** Persistent timers survive service worker lifecycle
- **Message Passing:** chrome.runtime.sendMessage for communication with content scripts

**Pattern:**
```typescript
// Service worker lifecycle
chrome.runtime.onInstalled.addListener(() => {
  // Initialize storage, set default settings
  chrome.storage.sync.set({ enabled: true, interval: 15 })
  
  // Create periodic alarm
  chrome.alarms.create('vocabulary-trigger', { periodInMinutes: 15 })
})

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'vocabulary-trigger') {
    const settings = await chrome.storage.sync.get(['enabled', 'whitelist'])
    if (settings.enabled) {
      // Fetch task and inject overlay
      showVocabularyTask()
    }
  }
})
```

**Challenges:**
- Service workers can be terminated at any time → use chrome.alarms, not setTimeout
- No DOM access → must communicate with content scripts via messaging
- Limited lifetime → keep tasks short, use storage for persistence

---

#### 9. Storage Strategy

**Decision:** Hybrid storage approach using chrome.storage APIs

**Storage Distribution:**

| Data Type | Storage API | Rationale |
|-----------|-------------|-----------|
| Settings, preferences | chrome.storage.sync | Syncs across devices (future feature) |
| Learning history | chrome.storage.local | Large dataset, doesn't need sync |
| Vocabulary cache | chrome.storage.local | API responses, temporary cache |
| Statistics | chrome.storage.local | Computed from history, local only |

**IndexedDB for History:**
```typescript
// Use Dexie.js wrapper for easier IndexedDB operations
import Dexie from 'dexie'

class HistoryDB extends Dexie {
  history!: Dexie.Table<HistoryEntry, number>
  
  constructor() {
    super('LearnToUnlockDB')
    this.version(1).stores({
      history: '++id, word, completedAt, topic, correctOnFirstTry'
    })
  }
}

const db = new HistoryDB()
```

**Quota Management:**
- chrome.storage.local: 10MB limit (sufficient for 5000+ history entries)
- chrome.storage.sync: 100KB limit (sufficient for settings)
- Monitor usage with chrome.storage.local.getBytesInUse()

---

#### 10. Build Optimization

**Decision:** Multi-chunk code splitting strategy

**Configuration:**
```typescript
// vite.config.ts - optimized build
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vue-vendor': ['vue'],
          'chart-vendor': ['chart.js'], // Only in statistics page
          'utils': ['date-fns', 'dexie'],
        }
      }
    },
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // Remove console.logs in production
      }
    }
  }
})
```

**Performance Budget:**
- Service worker: <100KB
- Content script: <200KB (including Vue runtime)
- Options page: <250KB (with code splitting)
- History page: <300KB (Chart.js lazy loaded)

---

## Integration Patterns

### Extension ↔ Backend Communication

**Pattern:** RESTful API with axios client

```typescript
// src/api/client.ts
import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
})

// Retry logic for network failures
apiClient.interceptors.response.use(
  response => response,
  async error => {
    if (error.code === 'ECONNABORTED' || error.response?.status >= 500) {
      // Retry up to 3 times with exponential backoff
      return retryRequest(error.config, 3)
    }
    throw error
  }
)
```

**API Endpoints:**
- `POST /api/tasks/generate` - Generate vocabulary task
- `GET /api/topics` - List all topics
- `GET /api/vocabulary?topic={slug}&difficulty={level}` - Get words by topic
- `POST /api/feedback` - User feedback submission (optional)

---

### Service Worker ↔ Content Script Communication

**Pattern:** Message passing with chrome.runtime API

```typescript
// Service worker sends task to content script
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  chrome.tabs.sendMessage(tabs[0].id, {
    type: 'SHOW_OVERLAY',
    payload: vocabularyTask
  })
})

// Content script receives and displays overlay
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SHOW_OVERLAY') {
    showOverlay(message.payload)
    sendResponse({ success: true })
  }
})
```

---

## Development Environment

### Local Development Setup

**Prerequisites:**
- Node.js 18+ (for Vite and Vue)
- PHP 8.2+ (for Laravel 11)
- Composer (PHP package manager)
- Chrome browser (for extension testing)

**Extension Development:**
```bash
# Install dependencies
npm install

# Start dev server with HMR
npm run dev

# Load unpacked extension in Chrome
# Navigate to chrome://extensions
# Enable "Developer mode"
# Click "Load unpacked" and select dist/ folder
```

**Backend Development:**
```bash
# Navigate to backend directory
cd backend

# Install dependencies
composer install

# Create SQLite database
touch database/database.sqlite

# Run migrations and seeders
php artisan migrate --seed

# Start development server
php artisan serve
```

---

## Security Considerations

### Content Security Policy (CSP)

**Manifest V3 CSP:**
```json
{
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'",
    "sandbox": "sandbox allow-scripts allow-forms allow-popups"
  }
}
```

**Implications:**
- No inline scripts allowed → all JS must be in separate files
- No `eval()` or `new Function()` → affects some libraries
- Vue runtime build (no template compiler in browser)

### API Key Management

**Decision:** Store API keys in Laravel .env file, not in extension

**Rationale:**
- Extension code is visible to users (can extract API keys)
- Backend acts as proxy, extension never sees OpenAI keys
- Rate limiting and abuse prevention on backend

```php
// Backend only
$openai = OpenAI::client(env('OPENAI_API_KEY'));
```

---

## Browser Compatibility

### Target Browsers

**Primary:** Chrome 88+ (Manifest V3 support)  
**Secondary:** Edge 88+ (Chromium-based)  
**Future:** Firefox 109+ (Manifest V3 support)

### WebExtension API Usage

**Use only cross-browser APIs:**
- `chrome.storage` (available in Firefox as `browser.storage`)
- `chrome.alarms` (available in Firefox)
- `chrome.tabs` (cross-browser)
- `chrome.runtime` (cross-browser)

**Avoid Chrome-only APIs:**
- `chrome.action` (use `browser_action` fallback for Firefox)
- Chrome-specific features without polyfills

---

## Monitoring & Debugging

### Error Tracking

**Decision:** Use console logging with levels (dev) + Sentry (production, optional)

```typescript
// src/utils/logger.ts
export const logger = {
  info: (message: string, data?: any) => {
    if (import.meta.env.DEV) console.log('[INFO]', message, data)
  },
  error: (message: string, error?: Error) => {
    console.error('[ERROR]', message, error)
    // Send to Sentry in production
    if (import.meta.env.PROD && window.Sentry) {
      Sentry.captureException(error, { extra: { message } })
    }
  }
}
```

### Performance Monitoring

**Tools:**
- Chrome DevTools Performance tab
- Lighthouse for extension pages
- chrome://extensions → Inspect service worker (for background debugging)

---

## Open Questions & Future Research

### Resolved Questions:
✅ Which AI service to use? → OpenAI GPT-4 + DALL-E 3 (with Gemini fallback)  
✅ How to isolate overlay styles? → Shadow DOM  
✅ How to persist data? → chrome.storage + IndexedDB  
✅ How to handle service worker lifecycle? → chrome.alarms for persistence  

### Future Research (Post-MVP):
- [ ] Spaced repetition algorithm implementation (Anki, SuperMemo)
- [ ] Offline mode with service worker cache
- [ ] Browser sync for history across devices
- [ ] WebAssembly for performance-critical operations
- [ ] Voice pronunciation using Web Speech API

---

## References & Resources

**Official Documentation:**
- [Chrome Extension Manifest V3](https://developer.chrome.com/docs/extensions/mv3/)
- [Vue 3 Documentation](https://vuejs.org/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Laravel 11 Documentation](https://laravel.com/docs/11.x)

**Best Practices:**
- [Chrome Extension Best Practices](https://developer.chrome.com/docs/extensions/mv3/best_practices/)
- [Vue 3 Performance Tips](https://vuejs.org/guide/best-practices/performance.html)
- [Tailwind Design System Setup](https://tailwindcss.com/docs/customization)

**Libraries & Tools:**
- [CRXJS Vite Plugin](https://crxjs.dev/vite-plugin/)
- [Dexie.js (IndexedDB wrapper)](https://dexie.org/)
- [Chart.js](https://www.chartjs.org/)
- [date-fns](https://date-fns.org/)

---

**Last Updated:** 2026-01-22  
**Status:** ✅ All technology decisions finalized

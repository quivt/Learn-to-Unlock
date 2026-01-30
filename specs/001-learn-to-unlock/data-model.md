# Data Model Specification

**Feature:** Learn to Unlock - English Vocabulary Extension  
**Created:** 2026-01-22  
**Version:** 1.0

---

## Overview

This document defines the data structures, storage mechanisms, and relationships for the Learn to Unlock extension. The system uses a hybrid storage approach:
- **Extension Storage:** chrome.storage.sync (settings), chrome.storage.local (cache), IndexedDB (history)
- **Backend Storage:** SQLite database (vocabulary, topics)

---

## Extension Data Models

### 1. User Settings (chrome.storage.sync)

Stored in browser sync storage for cross-device persistence (future feature).

```typescript
interface ExtensionSettings {
  // Core settings
  enabled: boolean;                     // Master toggle for extension
  
  // Topic preferences
  selectedTopics: string[];             // Array of topic slugs (e.g., ['business', 'technology'])
  
  // Trigger configuration
  triggerMode: 'time' | 'pageCount' | 'both';  // How overlay is triggered
  triggerInterval: number;              // Minutes between overlays (5, 10, 15, 30)
  triggerPageCount: number;             // Pages before overlay (5, 10, 20)
  
  // Schedule configuration
  activeHoursEnabled: boolean;          // Whether to respect active hours
  activeHoursStart: string;             // Start time (24h format, e.g., "09:00")
  activeHoursEnd: string;               // End time (24h format, e.g., "17:00")
  
  // Whitelist/Blacklist
  whitelist: string[];                  // URL patterns to never show overlay
  blacklistMode: boolean;               // If true, only show on whitelisted sites
  
  // UI preferences
  darkMode: boolean | 'system';         // Dark mode preference
  language: string;                     // UI language (default: 'en')
  
  // Feature flags
  imageTasks: boolean;                  // Enable/disable image recognition tasks
  pronunciation: boolean;               // Enable/disable audio pronunciation
  
  // Version tracking
  version: string;                      // Extension version when settings created
  onboardingCompleted: boolean;         // Whether user completed onboarding
}
```

**Default Values:**
```typescript
const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: true,
  selectedTopics: ['general', 'daily-life'],
  triggerMode: 'time',
  triggerInterval: 15,
  triggerPageCount: 10,
  activeHoursEnabled: false,
  activeHoursStart: '09:00',
  activeHoursEnd: '17:00',
  whitelist: [],
  blacklistMode: false,
  darkMode: 'system',
  language: 'en',
  imageTasks: true,
  pronunciation: true,
  version: '1.0.0',
  onboardingCompleted: false,
}
```

**Storage Key:** `settings`  
**Size Limit:** chrome.storage.sync = 100KB (current: ~2KB)  
**Access Pattern:** Read on extension load, write on settings change

---

### 2. Vocabulary Task (Runtime + Cache)

Represents a single learning task fetched from backend.

```typescript
interface VocabularyTask {
  // Identifiers
  id: string;                           // Unique task ID (UUID)
  wordId: number;                       // Backend vocabulary ID
  
  // Content
  word: string;                         // The vocabulary word
  definition: string;                   // Word definition
  exampleSentence: string;              // Example sentence using the word
  
  // Metadata
  topic: string;                        // Topic slug (e.g., 'business')
  topicName: string;                    // Human-readable topic name
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  
  // Task configuration
  taskType: 'text-input' | 'image-recognition';
  
  // Image recognition specific
  imageUrl?: string;                    // AI-generated image URL (if image task)
  multipleChoiceOptions?: string[];    // 4 options including correct answer
  correctAnswerIndex?: number;          // Index of correct answer (0-3)
  
  // Validation
  correctAnswer: string;                // The correct word for validation
  caseSensitive: boolean;               // Whether answer validation is case-sensitive
  
  // Timestamps
  createdAt: string;                    // ISO 8601 timestamp
  expiresAt?: string;                   // Cache expiration (optional)
}
```

**Example:**
```typescript
const exampleTextTask: VocabularyTask = {
  id: 'task-uuid-12345',
  wordId: 487,
  word: 'Serendipity',
  definition: 'The occurrence of finding valuable or pleasant things by chance',
  exampleSentence: 'Finding that rare book was pure serendipity.',
  topic: 'general',
  topicName: 'General Vocabulary',
  difficulty: 'intermediate',
  taskType: 'text-input',
  correctAnswer: 'serendipity',
  caseSensitive: false,
  createdAt: '2026-01-22T10:30:00Z',
}

const exampleImageTask: VocabularyTask = {
  id: 'task-uuid-67890',
  wordId: 523,
  word: 'Telescope',
  definition: 'An optical instrument for viewing distant objects',
  exampleSentence: 'She used a telescope to observe the stars.',
  topic: 'science',
  topicName: 'Science & Technology',
  difficulty: 'beginner',
  taskType: 'image-recognition',
  imageUrl: 'https://api.example.com/images/telescope_abc123.jpg',
  multipleChoiceOptions: ['Microscope', 'Telescope', 'Binoculars', 'Camera'],
  correctAnswerIndex: 1,
  correctAnswer: 'telescope',
  caseSensitive: false,
  createdAt: '2026-01-22T10:35:00Z',
}
```

**Storage:** Cached in chrome.storage.local with key `taskCache:{taskId}`  
**Cache Duration:** 24 hours  
**Access Pattern:** Fetch from API → cache → serve from cache if available

---

### 3. Learning History Entry (IndexedDB)

Records each completed vocabulary task for history and statistics.

```typescript
interface HistoryEntry {
  // Primary key
  id?: number;                          // Auto-increment ID (IndexedDB)
  
  // Task reference
  taskId: string;                       // Original task ID
  wordId: number;                       // Backend vocabulary ID
  word: string;                         // The word learned
  
  // Content (stored for offline viewing)
  definition: string;
  exampleSentence: string;
  imageUrl?: string;                    // If image task
  
  // Metadata
  topic: string;                        // Topic slug
  topicName: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  taskType: 'text-input' | 'image-recognition';
  
  // Performance metrics
  completedAt: string;                  // ISO 8601 timestamp
  attemptsRequired: number;             // Number of attempts (1 = correct on first try)
  correctOnFirstTry: boolean;           // Derived from attemptsRequired
  timeSpent: number;                    // Seconds spent on task
  
  // Session tracking
  sessionId: string;                    // Groups tasks in same browsing session
  triggerType: 'time' | 'pageCount';    // What triggered this task
}
```

**IndexedDB Schema:**
```typescript
// Using Dexie.js
import Dexie from 'dexie'

class LearnToUnlockDB extends Dexie {
  history!: Dexie.Table<HistoryEntry, number>
  
  constructor() {
    super('LearnToUnlockDB')
    
    this.version(1).stores({
      history: '++id, word, completedAt, topic, correctOnFirstTry, wordId',
    })
  }
}

const db = new LearnToUnlockDB()
```

**Indexes:**
- `id` (primary, auto-increment)
- `word` (for search)
- `completedAt` (for date range queries)
- `topic` (for filtering)
- `correctOnFirstTry` (for statistics)
- `wordId` (for duplicate detection)

**Access Patterns:**
- **Insert:** After each task completion
- **Query:** History page (paginated, filtered by topic/date)
- **Aggregate:** Statistics calculations (streak, accuracy, words per day)

**Quota Management:**
- Limit: 5000 entries (oldest deleted first if exceeded)
- Estimated size: 2KB per entry = 10MB total
- chrome.storage.local quota: 10MB (sufficient)

---

### 4. Statistics (Computed)

Statistics are computed on-demand from HistoryEntry data, not stored separately.

```typescript
interface Statistics {
  // Overview
  totalWordsLearned: number;            // Unique words in history
  currentStreak: number;                // Consecutive days with learning
  longestStreak: number;                // Best streak ever
  
  // Performance
  overallAccuracy: number;              // % correct on first try
  averageAttemptsPerTask: number;       // Avg attempts needed
  averageTimePerTask: number;           // Avg seconds per task
  
  // Progress over time
  wordsPerDay: { date: string; count: number }[];       // Last 30 days
  wordsPerWeek: { week: string; count: number }[];      // Last 12 weeks
  wordsPerMonth: { month: string; count: number }[];    // Last 12 months
  
  // Topic breakdown
  topicDistribution: {
    topic: string;
    topicName: string;
    count: number;
    accuracy: number;
  }[];
  
  // Recent activity
  lastLearningDate: string;             // ISO 8601 timestamp
  tasksCompletedToday: number;
  tasksCompletedThisWeek: number;
  tasksCompletedThisMonth: number;
  
  // Goals (optional)
  dailyGoal?: number;                   // Target tasks per day
  dailyGoalProgress?: number;           // Current progress toward goal
}
```

**Computation Functions:**
```typescript
// Calculate current streak
function calculateStreak(history: HistoryEntry[]): number {
  const dates = history
    .map(h => new Date(h.completedAt).toDateString())
    .filter((date, idx, arr) => arr.indexOf(date) === idx) // Unique dates
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
  
  let streak = 0
  const today = new Date().toDateString()
  
  for (const date of dates) {
    const expectedDate = subDays(new Date(), streak).toDateString()
    if (date === expectedDate) {
      streak++
    } else {
      break
    }
  }
  
  return streak
}
```

---

### 5. Session Data (Runtime)

Tracks current browsing session for trigger logic.

```typescript
interface SessionData {
  sessionId: string;                    // UUID for current session
  sessionStart: string;                 // ISO 8601 timestamp
  
  // Trigger tracking
  pagesVisited: number;                 // Pages since last trigger
  lastTriggerTime: string;              // ISO 8601 timestamp
  
  // State
  isOverlayActive: boolean;             // Whether overlay currently shown
  currentTask: VocabularyTask | null;   // Current task being displayed
  
  // Performance
  tasksCompletedThisSession: number;
  wordsLearnedThisSession: string[];    // Array of words (for deduplication)
}
```

**Storage:** In-memory in service worker  
**Persistence:** chrome.storage.local (persisted on service worker termination)  
**Access Pattern:** Updated on every page navigation and alarm event

---

## Backend Data Models (SQLite)

### 6. Topics Table

Categorizes vocabulary into learning topics.

```sql
CREATE TABLE topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  difficulty VARCHAR(20) DEFAULT 'beginner',
  icon VARCHAR(50),
  word_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Laravel Model:**
```php
class Topic extends Model {
  protected $fillable = ['name', 'slug', 'description', 'difficulty', 'icon'];
  
  public function vocabulary() {
    return $this->hasMany(Vocabulary::class);
  }
}
```

**Seed Data (10 topics minimum):**
- general (General Vocabulary)
- business (Business & Finance)
- technology (Technology & Computing)
- science (Science & Nature)
- travel (Travel & Geography)
- health (Health & Medicine)
- education (Education & Academia)
- daily-life (Daily Life & Hobbies)
- arts (Arts & Culture)
- law (Law & Government)

---

### 7. Vocabulary Table

Stores vocabulary words with definitions and metadata.

```sql
CREATE TABLE vocabulary (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id INTEGER NOT NULL,
  word VARCHAR(255) NOT NULL,
  definition TEXT NOT NULL,
  example_sentence TEXT NOT NULL,
  difficulty VARCHAR(20) DEFAULT 'beginner',
  
  -- Image task specific
  image_url TEXT,
  image_prompt TEXT,
  cached_at DATETIME,
  
  -- Multiple choice options (JSON)
  multiple_choice_options TEXT,
  
  -- Metadata
  usage_count INTEGER DEFAULT 0,
  last_used_at DATETIME,
  
  -- Timestamps
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE CASCADE
);

CREATE INDEX idx_vocabulary_topic ON vocabulary(topic_id);
CREATE INDEX idx_vocabulary_difficulty ON vocabulary(difficulty);
CREATE INDEX idx_vocabulary_word ON vocabulary(word);
```

**Laravel Model:**
```php
class Vocabulary extends Model {
  protected $fillable = [
    'topic_id', 'word', 'definition', 'example_sentence', 
    'difficulty', 'image_url', 'image_prompt', 'cached_at',
    'multiple_choice_options'
  ];
  
  protected $casts = [
    'multiple_choice_options' => 'array',
    'cached_at' => 'datetime',
    'last_used_at' => 'datetime',
  ];
  
  public function topic() {
    return $this->belongsTo(Topic::class);
  }
  
  // Increment usage counter
  public function markAsUsed() {
    $this->increment('usage_count');
    $this->update(['last_used_at' => now()]);
  }
}
```

**Example Record:**
```php
[
  'id' => 487,
  'topic_id' => 1,
  'word' => 'Serendipity',
  'definition' => 'The occurrence of finding valuable or pleasant things by chance',
  'example_sentence' => 'Finding that rare book was pure serendipity.',
  'difficulty' => 'intermediate',
  'image_url' => null,
  'image_prompt' => null,
  'cached_at' => null,
  'multiple_choice_options' => null,
  'usage_count' => 42,
  'last_used_at' => '2026-01-22 10:30:00',
]
```

---

### 8. AI Generated Cache Table (Optional)

Caches AI-generated content to reduce API costs.

```sql
CREATE TABLE ai_cache (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cache_key VARCHAR(255) UNIQUE NOT NULL,
  cache_type VARCHAR(50) NOT NULL, -- 'vocabulary' or 'image'
  
  -- Request parameters (for cache key generation)
  topic_slug VARCHAR(100),
  difficulty VARCHAR(20),
  word VARCHAR(255),
  
  -- Cached response
  response_data TEXT NOT NULL, -- JSON
  
  -- Metadata
  api_provider VARCHAR(50), -- 'openai', 'gemini'
  tokens_used INTEGER,
  cost_usd DECIMAL(10, 6),
  
  -- Cache management
  hit_count INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME,
  last_accessed_at DATETIME
);

CREATE INDEX idx_ai_cache_key ON ai_cache(cache_key);
CREATE INDEX idx_ai_cache_expires ON ai_cache(expires_at);
```

**Cache Key Generation:**
```php
function generateCacheKey(string $type, array $params): string {
  ksort($params);
  return $type . ':' . md5(json_encode($params));
}

// Example: "vocabulary:a3f4e2c1b5d6..." for specific topic+difficulty
```

**Cache Expiration:**
- Vocabulary tasks: 30 days
- Images: 90 days (images rarely change)
- Automatic cleanup: Delete entries older than expiration

---

## Data Relationships

### Entity Relationship Diagram

```
┌─────────────────┐
│     Topics      │
│─────────────────│
│ id (PK)         │
│ name            │
│ slug (UNIQUE)   │
│ difficulty      │
│ word_count      │
└────────┬────────┘
         │
         │ 1:N (hasMany)
         │
         ▼
┌─────────────────────────┐
│     Vocabulary          │
│─────────────────────────│
│ id (PK)                 │
│ topic_id (FK)           │
│ word                    │
│ definition              │
│ example_sentence        │
│ difficulty              │
│ image_url               │
│ multiple_choice_options │
│ usage_count             │
└─────────────────────────┘

Extension Storage (Separate)
┌──────────────────────┐
│  ExtensionSettings   │  (chrome.storage.sync)
└──────────────────────┘

┌──────────────────────┐
│   VocabularyTask     │  (chrome.storage.local cache)
└──────────────────────┘

┌──────────────────────┐
│   HistoryEntry       │  (IndexedDB)
│──────────────────────│
│ id (PK)              │
│ wordId (ref)         │ ───▶ References Vocabulary.id (loosely coupled)
│ word                 │
│ completedAt          │
│ topic                │
└──────────────────────┘
```

---

## Data Flow Diagrams

### Task Generation Flow

```
1. Service Worker triggers task generation
   ↓
2. Check chrome.storage.local cache for unused tasks
   ↓ (cache miss)
3. API Request: POST /api/tasks/generate
   {
     topics: ['business', 'technology'],
     difficulty: 'intermediate',
     taskType: 'random' // or 'text-input' | 'image-recognition'
   }
   ↓
4. Backend checks Vocabulary table
   ↓ (found cached vocabulary)
5. Backend returns VocabularyTask JSON
   ↓
6. Service Worker caches task in chrome.storage.local
   ↓
7. Service Worker sends task to Content Script
   ↓
8. Content Script displays overlay with task
```

### History Recording Flow

```
1. User completes task in overlay
   ↓
2. Content Script validates answer
   ↓ (correct)
3. Create HistoryEntry object
   {
     taskId, wordId, word, definition,
     completedAt, attemptsRequired,
     correctOnFirstTry, timeSpent, ...
   }
   ↓
4. Insert into IndexedDB (db.history.add())
   ↓
5. Update session statistics in service worker
   ↓
6. Dismiss overlay
```

---

## Storage Quotas & Limits

| Storage Type | Quota | Current Usage | Buffer |
|--------------|-------|---------------|--------|
| chrome.storage.sync | 100 KB | ~2 KB | 98 KB |
| chrome.storage.local | 10 MB | ~2 MB (5000 entries) | 8 MB |
| IndexedDB | 10 MB* | ~10 MB (5000 entries) | Managed |

\* chrome.storage.local and IndexedDB share quota

**Quota Management Strategy:**
1. Monitor usage with `chrome.storage.local.getBytesInUse()`
2. Implement automatic cleanup when approaching 80% quota
3. Delete oldest history entries first (FIFO)
4. Warn user if approaching quota limit

---

## Data Migration & Versioning

### Schema Version Tracking

```typescript
interface SchemaVersion {
  version: number;
  appliedAt: string;
}

// Stored in chrome.storage.local
const CURRENT_SCHEMA_VERSION = 1
```

### Migration Example (Future v1 → v2)

```typescript
async function migrateData() {
  const { schemaVersion } = await chrome.storage.local.get('schemaVersion')
  
  if (!schemaVersion || schemaVersion < 2) {
    // Migration logic: Add new field to settings
    const { settings } = await chrome.storage.sync.get('settings')
    settings.newField = defaultValue
    await chrome.storage.sync.set({ settings })
    
    // Update schema version
    await chrome.storage.local.set({ schemaVersion: 2 })
  }
}
```

---

## Data Export Format

Users can export their learning history as JSON or CSV.

### JSON Export Format

```json
{
  "exportedAt": "2026-01-22T10:30:00Z",
  "version": "1.0",
  "user": {
    "totalWords": 487,
    "currentStreak": 14,
    "overallAccuracy": 0.87
  },
  "history": [
    {
      "word": "Serendipity",
      "definition": "The occurrence of finding valuable or pleasant things by chance",
      "topic": "General Vocabulary",
      "completedAt": "2026-01-22T09:15:00Z",
      "correctOnFirstTry": true,
      "attemptsRequired": 1,
      "timeSpent": 12
    }
  ]
}
```

### CSV Export Format

```csv
Word,Definition,Topic,Completed At,Correct on First Try,Attempts,Time Spent (s)
Serendipity,"The occurrence of finding valuable or pleasant things by chance",General Vocabulary,2026-01-22T09:15:00Z,Yes,1,12
Telescope,"An optical instrument for viewing distant objects",Science & Technology,2026-01-22T09:45:00Z,No,2,28
```

---

## Summary

### Extension Storage:
- **Settings:** chrome.storage.sync (~2 KB)
- **Cache:** chrome.storage.local (~500 KB)
- **History:** IndexedDB (~10 MB, 5000 entries)

### Backend Storage:
- **Topics:** 10+ categories
- **Vocabulary:** 1000+ words at launch
- **AI Cache:** Optional, reduces API costs

### Key Features:
- Hybrid storage for optimal performance
- Computed statistics (no separate storage)
- Automatic quota management
- Export capability for user data ownership

---

**Last Updated:** 2026-01-22  
**Status:** ✅ Data model finalized

# Task Breakdown: Learn to Unlock - English Vocabulary Extension

**Constitution Version:** 1.0.0

**Plan Reference:** [plan.md](./plan.md)

**Created:** 2026-01-22

**Sprint/Milestone:** MVP Development (4 weeks)

---

## Overview

This task breakdown organizes work by user story to enable independent implementation and testing. Each phase represents a complete, deliverable increment of functionality.

**Organization Strategy:**
- **Phase 1:** Setup & Infrastructure
- **Phase 2:** Foundational Components (blocking prerequisites)
- **Phase 3:** User Story 1 - Basic Vocabulary Learning (MVP)
- **Phase 4:** User Story 2 - Trigger Configuration
- **Phase 5:** User Story 3 - Topic Selection & Management
- **Phase 6:** User Story 4 - Image-Based Learning
- **Phase 7:** User Story 5 - Whitelist & Schedule Control
- **Phase 8:** Cross-Cutting & Polish

**Key:**
- `[P]` = Parallelizable task (can be worked on simultaneously with other [P] tasks)
- `[US1]` = User Story 1 task
- `[US2]` = User Story 2 task
- etc.

---

## Phase 1: Setup & Infrastructure (Days 1-3)

**Goal:** Establish development environment and project scaffolding for both extension and backend.

**Duration:** 3 days

**Deliverable:** Working dev environment with hot reload, basic project structure

### Backend Setup

- [x] T001 Create Laravel 11 project in backend/ directory with SQLite configuration
- [x] T002 Configure .env file with database, CORS, and AI API keys per quickstart.md
- [x] T003 Create SQLite database file at backend/database/database.sqlite
- [x] T004 [P] Create Topics migration in backend/database/migrations/xxxx_create_topics_table.php
- [x] T005 [P] Create Vocabulary migration in backend/database/migrations/xxxx_create_vocabulary_table.php
- [x] T006 Run migrations to create database schema: php artisan migrate
- [x] T007 [P] Create Topic model in backend/app/Models/Topic.php with relationships
- [x] T008 [P] Create Vocabulary model in backend/app/Models/Vocabulary.php with relationships and markAsUsed() method
- [x] T009 [P] Create TopicSeeder in backend/database/seeders/TopicSeeder.php with 10 initial topics
- [x] T010 [P] Create VocabularySeeder in backend/database/seeders/VocabularySeeder.php with 50+ sample words
- [x] T011 Run seeders to populate initial data: php artisan db:seed
- [x] T012 Configure CORS in backend/config/cors.php to allow chrome-extension:// origins
- [x] T013 Start Laravel development server and verify /api/health endpoint works

### Extension Setup

- [x] T014 Initialize Vite + Vue 3 + TypeScript project in extension/ directory
- [x] T015 Install core dependencies: @crxjs/vite-plugin, webextension-polyfill, vue-router, axios
- [x] T016 Install UI dependencies: tailwindcss, postcss, autoprefixer, chart.js, date-fns, dexie
- [x] T017 Configure Vite in extension/vite.config.ts with CRXJS plugin and multi-entry setup
- [x] T018 Configure Tailwind CSS in extension/tailwind.config.js with dark mode and design tokens
- [x] T019 Create extension/src/assets/main.css with Tailwind imports and custom styles
- [x] T020 Create Manifest V3 configuration in extension/manifest.json with all required permissions
- [x] T021 Create directory structure: src/{background,content,pages,components,api,utils,assets}
- [x] T022 Create API client in extension/src/api/client.ts with axios base configuration and retry logic
- [x] T023 Create storage utilities in extension/src/utils/storage.ts for chrome.storage wrappers
- [x] T024 Create TypeScript types in extension/src/types/index.ts for all data models from data-model.md
- [x] T025 Create .env file with VITE_API_BASE_URL=http://localhost:8000/api
- [x] T026 Start Vite dev server and verify extension loads in chrome://extensions/

**Acceptance Criteria:**
- [ ] Backend server running at http://localhost:8000 with /api/health returning 200
- [ ] Extension dev server running at http://localhost:3000 with HMR working
- [ ] Extension loads in Chrome without console errors
- [ ] SQLite database has 10 topics and 50+ vocabulary words

---

## Phase 2: Foundational Components (Days 3-5)

**Goal:** Build shared infrastructure required by all user stories.

**Duration:** 2-3 days

**Deliverable:** Backend API endpoints, service worker skeleton, storage layer

### Backend API Foundation

- [x] T027 Create VocabularyController in backend/app/Http/Controllers/Api/VocabularyController.php
- [x] T028 Create TopicController in backend/app/Http/Controllers/Api/TopicController.php
- [x] T029 Implement GET /api/topics endpoint to list all topics in TopicController@index
- [x] T030 Implement GET /api/topics/{slug} endpoint to get single topic in TopicController@show
- [x] T031 Implement GET /api/vocabulary endpoint with filters (topic, difficulty, search) in VocabularyController@index
- [x] T032 Implement GET /api/vocabulary/{id} endpoint in VocabularyController@show
- [x] T033 Register all API routes in backend/routes/api.php
- [x] T034 Add rate limiting middleware to API routes (100 requests/minute)

### Extension Storage Layer

- [x] T035 Create ExtensionSettings interface in extension/src/types/settings.ts matching data-model.md
- [x] T036 Implement SettingsService in extension/src/services/SettingsService.ts with chrome.storage.sync operations
- [x] T037 Create default settings constant in extension/src/constants/defaults.ts
- [x] T038 [P] Create IndexedDB schema in extension/src/db/index.ts using Dexie for history storage
- [x] T039 [P] Implement HistoryService in extension/src/services/HistoryService.ts with IndexedDB operations

### Service Worker Foundation

- [x] T040 Create service worker entry point in extension/src/background/service-worker.ts
- [x] T041 Implement chrome.runtime.onInstalled listener to initialize default settings
- [x] T042 Implement message passing handler for content script communication
- [x] T043 Create API service in extension/src/background/services/ApiService.ts for backend communication

**Acceptance Criteria:**
- [ ] All API endpoints return correct responses with sample data
- [ ] Settings can be saved and loaded from chrome.storage.sync
- [ ] IndexedDB database created and accessible
- [ ] Service worker installs without errors

---

## Phase 3: User Story 1 - Basic Vocabulary Learning (Days 6-10) 🎯 MVP

**User Story:**  
*As a busy professional who browses the web daily, I want to learn English vocabulary without dedicating separate study time, so that I can improve my language skills through my existing browsing habits.*

**Goal:** Implement core learning loop - trigger overlay, display text-input task, validate answer, track progress.

**Duration:** 5 days

**Deliverable:** Working MVP - users can complete vocabulary tasks and see their learning history.

### Backend Task Generation

- [x] T044 [US1] Implement POST /api/tasks/generate endpoint in VocabularyController@generateTask
- [x] T045 [US1] Add task generation logic to select random vocabulary from database based on topics array
- [x] T046 [US1] Implement VocabularyTask response formatting matching api-spec.yaml schema
- [x] T047 [US1] Add excludeWords parameter support to avoid recently learned words

### Service Worker Trigger Logic

- [x] T048 [US1] Implement time-based trigger with chrome.alarms API in extension/src/background/services/TriggerService.ts
- [x] T049 [US1] Create alarm on extension install with 15-minute default interval
- [x] T050 [US1] Implement chrome.alarms.onAlarm listener to fetch task from API
- [x] T051 [US1] Add logic to send SHOW_OVERLAY message to active tab's content script

### Content Script & Overlay (Text Input)

- [x] T052 [US1] Create content script entry point in extension/src/content/index.ts
- [x] T053 [US1] Implement chrome.runtime.onMessage listener for SHOW_OVERLAY message
- [x] T054 [US1] Create shadow DOM host element and attach shadow root for style isolation
- [x] T055 [US1] Create Vue app mount point in extension/src/content/App.vue
- [x] T056 [US1] Implement overlay container component in extension/src/content/components/OverlayContainer.vue with fade-in animation
- [x] T057 [US1] Create TextInputTask component in extension/src/content/components/TextInputTask.vue
- [x] T058 [US1] Implement word display with definition and example sentence in TextInputTask.vue
- [x] T059 [US1] Add text input field with real-time validation in TextInputTask.vue
- [x] T060 [US1] Implement answer validation logic (case-insensitive comparison) in TextInputTask.vue
- [x] T061 [US1] Add visual feedback animations: shake for incorrect, checkmark for correct
- [x] T062 [US1] Implement overlay dismissal with fade-out animation on correct answer
- [x] T063 [US1] Send task completion message back to service worker with performance metrics

### History Tracking

- [x] T064 [US1] Create HistoryEntry interface in extension/src/types/history.ts matching data-model.md
- [x] T065 [US1] Implement history recording in service worker on task completion
- [x] T066 [US1] Save HistoryEntry to IndexedDB with timestamp, attempts, and time spent
- [x] T067 [US1] Update session statistics (words learned today, current streak)

### History Page (Basic)

- [x] T068 [US1] Create history page entry HTML in extension/src/pages/history/index.html
- [x] T069 [US1] Create history page Vue app in extension/src/pages/history/main.ts
- [x] T070 [US1] Implement HistoryList component in extension/src/pages/history/components/HistoryList.vue
- [x] T071 [US1] Add pagination controls (50 items per page) in HistoryList.vue
- [x] T072 [US1] Display word cards with word, definition, date, and performance in WordCard.vue
- [x] T073 [US1] Implement chronological sorting (newest first) in HistoryList.vue

**Acceptance Criteria (MVP Complete):**
- [ ] Extension triggers overlay after 15 minutes of browsing
- [ ] Overlay displays vocabulary word with definition and example sentence
- [ ] User can type answer and receive immediate feedback (correct/incorrect)
- [ ] Correct answer dismisses overlay and allows browsing
- [ ] Incorrect answer allows retry without dismissing overlay
- [ ] Completed tasks are saved to history with timestamp
- [ ] History page displays all learned words in chronological order
- [ ] User can complete at least 3 tasks in a browsing session

**Independent Test Scenario:**
1. Install extension
2. Browse any website
3. Wait 15 minutes (or manually trigger)
4. Complete 3 vocabulary tasks successfully
5. Open history page and verify 3 words are listed

---

## Phase 4: User Story 2 - Trigger Configuration (Days 11-12)

**User Story:**  
*As a student struggling with procrastination through excessive browsing, I want forced breaks that provide value rather than just blocking sites, so that I can build better habits while learning something useful.*

**Goal:** Allow users to configure trigger frequency (time-based and page-count).

**Duration:** 2 days

**Deliverable:** Settings page with trigger configuration that persists and affects overlay frequency.

### Settings Page Foundation

- [x] T074 [US2] Create options page entry HTML in extension/src/pages/options/index.html
- [x] T075 [US2] Create options page Vue app in extension/src/pages/options/main.ts with Vue Router
- [x] T076 [US2] Create main layout component in extension/src/pages/options/App.vue with navigation

### Trigger Configuration UI

- [x] T077 [US2] Create TriggerConfig component in extension/src/pages/options/components/TriggerConfig.vue
- [x] T078 [US2] Add trigger mode selector (time-based, page-count, both) in TriggerConfig.vue
- [x] T079 [US2] Implement time interval slider (5, 10, 15, 30 minutes) with visual feedback
- [x] T080 [US2] Implement page count slider (5, 10, 20 pages) with visual feedback
- [x] T081 [US2] Add save button with loading state and success feedback
- [x] T082 [US2] Load current settings on component mount from SettingsService
- [x] T083 [US2] Save settings changes to chrome.storage.sync via SettingsService

### Service Worker Trigger Enhancement

- [x] T084 [US2] Implement chrome.storage.onChanged listener in service worker to update trigger config
- [x] T085 [US2] Add page-count trigger logic using chrome.webNavigation.onCompleted
- [x] T086 [US2] Track pages visited counter in service worker state
- [x] T087 [US2] Trigger overlay when page count reaches configured threshold
- [x] T088 [US2] Reset page counter after overlay is shown
- [x] T089 [US2] Support "both" mode to trigger on whichever condition is met first

**Acceptance Criteria:**
- [ ] Settings page is accessible from extension popup (right-click icon → Options)
- [ ] User can select trigger mode (time, page-count, or both)
- [ ] Time interval changes take effect immediately (alarm is recreated)
- [ ] Page count trigger works correctly (counts page navigations)
- [ ] Settings persist across browser restarts
- [ ] User can configure trigger to match their desired discipline level

**Independent Test Scenario:**
1. Open settings page
2. Set trigger to "page-count" mode with 5 pages
3. Navigate to 5 different websites
4. Verify overlay appears after 5th navigation
5. Change to time-based mode with 10 minutes
6. Verify overlay appears after 10 minutes

---

## Phase 5: User Story 3 - Topic Selection & Management (Days 13-15)

**User Story:**  
*As a language learner preparing for professional certification, I want to focus vocabulary learning on specific topics (business, technical), so that I can build domain-specific language proficiency.*

**Goal:** Enable topic selection in settings and filter vocabulary tasks by selected topics.

**Duration:** 3 days

**Deliverable:** Topic selection UI, topic-filtered task generation, topic-filtered history view.

### Topic Selection UI

- [x] T090 [US3] Create TopicSelector component in extension/src/pages/options/components/TopicSelector.vue
- [x] T091 [US3] Fetch all topics from /api/topics endpoint on component mount
- [x] T092 [US3] Display topics in a grid layout with icon, name, and difficulty badge
- [x] T093 [US3] Implement multi-select checkboxes for topic selection
- [x] T094 [US3] Add "Select All" and "Clear All" helper buttons
- [x] T095 [US3] Require at least one topic to be selected (validation)
- [x] T096 [US3] Save selected topics to settings via SettingsService
- [x] T097 [US3] Add visual indicator for currently selected topics count

### Backend Topic Filtering

- [x] T098 [US3] Update POST /api/tasks/generate to filter by topics array parameter
- [x] T099 [US3] Implement query logic to randomly select from vocabulary matching selected topics
- [x] T100 [US3] Return appropriate error if no vocabulary found for selected topics

### Service Worker Topic Integration

- [x] T101 [US3] Update ApiService to send selectedTopics from settings in task generation request
- [x] T102 [US3] Handle empty topics error gracefully (show notification to user)

### History Filtering

- [x] T103 [US3] Add topic filter dropdown to HistoryList component in extension/src/pages/history/components/HistoryList.vue
- [x] T104 [US3] Implement client-side filtering by selected topic
- [x] T105 [US3] Display topic badge on each word card in history
- [x] T106 [US3] Show topic distribution summary at top of history page

**Acceptance Criteria:**
- [ ] Settings page displays all 10 topics with icons
- [ ] User can select multiple topics simultaneously
- [ ] At least one topic must be selected (validation prevents saving with zero topics)
- [ ] Generated tasks only come from selected topics
- [ ] History page can be filtered by topic
- [ ] Topic badges are visible on history word cards

**Independent Test Scenario:**
1. Open settings and select only "Business" and "Technology" topics
2. Save settings
3. Complete 10 vocabulary tasks
4. Verify all tasks are from Business or Technology topics
5. Open history and filter by "Business" topic
6. Verify only Business words are shown

---

## Phase 6: User Story 4 - Image-Based Learning (Days 16-18)

**User Story:**  
*As a visual learner who retains information better through images, I want vocabulary tasks that show images rather than just text definitions, so that I can create stronger memory associations with new words.*

**Goal:** Implement image recognition tasks with AI-generated images and multiple choice.

**Duration:** 3 days

**Deliverable:** Image-based tasks with 4 multiple choice options, image caching, history with images.

### Backend AI Integration

- [x] T107 [US4] Create AIService class in backend/app/Services/AIService.php for OpenAI integration
- [x] T108 [US4] Implement generateVocabularyImage() method using DALL-E 3 API
- [x] T109 [US4] Add image generation logic to VocabularyController@generateTask when taskType=image-recognition
- [x] T110 [US4] Generate 4 multiple choice options (1 correct + 3 distractors from same topic)
- [x] T111 [US4] Cache generated images to backend/storage/app/public/images/ directory
- [x] T112 [US4] Update Vocabulary model to store image_url and multiple_choice_options
- [x] T113 [US4] Implement fallback to cached images if AI API fails or quota exceeded

### Image Recognition Task Component

- [x] T114 [US4] Create ImageRecognitionTask component in extension/src/content/components/ImageRecognitionTask.vue
- [x] T115 [US4] Display AI-generated image at large size (512x512px) in ImageRecognitionTask.vue
- [x] T116 [US4] Render 4 multiple choice buttons below image
- [x] T117 [US4] Implement click handler for option selection
- [x] T118 [US4] Add visual feedback on selection (highlight selected, shake if wrong)
- [x] T119 [US4] Show correct answer with checkmark animation on success
- [x] T120 [US4] Implement loading state while image loads with skeleton placeholder

### Task Router Logic

- [x] T121 [US4] Update OverlayContainer.vue to route between TextInputTask and ImageRecognitionTask based on taskType
- [x] T122 [US4] Implement 50/50 random distribution of task types in backend task generation
- [x] T123 [US4] Add task type preference toggle in settings (optional: all text, all image, or mixed)

### History with Images

- [x] T124 [US4] Update WordCard component to display thumbnail image if task was image-based
- [x] T125 [US4] Add click-to-expand functionality for image thumbnails in history
- [x] T126 [US4] Implement image lazy loading for history page performance

**Acceptance Criteria:**
- [ ] Image recognition tasks appear with ~50% frequency
- [ ] Images clearly illustrate the vocabulary word
- [ ] User can select from 4 multiple choice options
- [ ] Correct selection dismisses overlay, incorrect shows feedback and allows retry
- [ ] Generated images are cached to avoid regeneration
- [ ] History page displays image thumbnails for image-based tasks
- [ ] Images load efficiently without blocking UI

**Independent Test Scenario:**
1. Complete 10 vocabulary tasks
2. Verify at least 4-5 are image recognition tasks
3. For image tasks, verify image is relevant to vocabulary word
4. Select incorrect answer and verify feedback appears
5. Select correct answer and verify overlay dismisses
6. Open history and verify image thumbnails appear
7. Click thumbnail to view full-size image

---

## Phase 7: User Story 5 - Whitelist & Schedule Control (Days 19-20)

**User Story:**  
*As a user who occasionally needs uninterrupted browsing (online banking, work meetings), I want to whitelist specific websites from learning interruptions, so that I can prevent extension from interfering with critical online activities.*

**Goal:** Implement whitelist management and active hours scheduling.

**Duration:** 2 days

**Deliverable:** Whitelist UI, URL pattern matching, active hours configuration.

### Whitelist Management UI

- [x] T127 [US5] Create WhitelistManager component in extension/src/pages/options/components/WhitelistManager.vue
- [x] T128 [US5] Implement URL input field with "Add" button in WhitelistManager.vue
- [x] T129 [US5] Display current whitelist items in a list with delete buttons
- [x] T130 [US5] Add URL validation (basic format checking)
- [x] T131 [US5] Support wildcard patterns (e.g., *.bank.com, *.work.com)
- [x] T132 [US5] Provide suggested whitelist items (banking, government sites)
- [x] T133 [US5] Save whitelist array to settings via SettingsService

### Active Hours Configuration

- [x] T134 [US5] Create ActiveHours component in extension/src/pages/options/components/ActiveHours.vue
- [x] T135 [US5] Add enable/disable toggle for active hours feature
- [x] T136 [US5] Implement start time picker (HH:MM format, 24-hour)
- [x] T137 [US5] Implement end time picker (HH:MM format, 24-hour)
- [x] T138 [US5] Add visual timeline showing active/inactive periods
- [x] T139 [US5] Save active hours settings to chrome.storage.sync

### Service Worker Whitelist & Schedule Logic

- [x] T140 [US5] Create WhitelistService in extension/src/background/services/WhitelistService.ts
- [x] T141 [US5] Implement URL pattern matching function (supports wildcards and regex)
- [x] T142 [US5] Check current tab URL against whitelist before triggering overlay
- [x] T143 [US5] Skip trigger if current site is whitelisted
- [x] T144 [US5] Implement active hours checking in TriggerService
- [x] T145 [US5] Compare current time against activeHoursStart and activeHoursEnd
- [x] T146 [US5] Skip trigger if outside active hours

### Quick Whitelist from Popup

- [x] T147 [US5] Create popup UI in extension/src/popup/index.html with "Whitelist this site" button
- [x] T148 [US5] Implement popup logic in extension/src/popup/main.ts to get current tab URL
- [x] T149 [US5] Add current site to whitelist on button click
- [x] T150 [US5] Show confirmation message in popup

### Master Enable/Disable Toggle

- [x] T151 [US5] Add master enable/disable toggle to options page header
- [x] T152 [US5] Add enable/disable toggle to popup for quick access
- [x] T153 [US5] Update service worker to check settings.enabled before any trigger
- [x] T154 [US5] Add visual indicator (icon badge) when extension is disabled

**Acceptance Criteria:**
- [ ] User can add URLs to whitelist from settings page
- [ ] Wildcard patterns work correctly (*.example.com matches all subdomains)
- [ ] Whitelisted sites never show overlay
- [ ] User can set active hours (e.g., 9am-5pm)
- [ ] Overlay does not trigger outside active hours
- [ ] User can quickly whitelist current site from popup
- [ ] Master toggle disables all triggers immediately
- [ ] Extension icon shows disabled state visually

**Independent Test Scenario:**
1. Open settings and add "*.google.com" to whitelist
2. Navigate to any Google site (gmail.com, drive.google.com)
3. Verify overlay never appears on Google sites
4. Set active hours to 9:00-17:00 (assuming current time is outside)
5. Verify overlay does not trigger outside active hours
6. Navigate to any website and click extension icon
7. Click "Whitelist this site" and verify site is added
8. Toggle master disable and verify overlay stops appearing

---

## Phase 8: Cross-Cutting & Polish (Days 21-24)

**Goal:** Statistics dashboard, data export, onboarding, accessibility, performance optimization, production build.

**Duration:** 4 days

**Deliverable:** Polished, production-ready extension with analytics, onboarding, and optimizations.

### Statistics Dashboard

- [x] T155 Create statistics page entry HTML in extension/src/pages/statistics/index.html
- [x] T156 Create statistics page Vue app in extension/src/pages/statistics/main.ts
- [x] T157 Implement StatisticsService in extension/src/services/StatisticsService.ts to compute metrics from history
- [x] T158 Create learning streak calculation function (consecutive days with learning)
- [x] T159 Create StatsOverview component in extension/src/pages/statistics/components/StatsOverview.vue with total words, streak, accuracy
- [x] T160 Implement ProgressChart component using Chart.js for words per day/week/month
- [x] T161 Create TopicDistribution component with pie chart showing topic breakdown
- [x] T162 Add accuracy trend line chart showing improvement over time
- [x] T163 Implement daily/weekly goal setting with progress indicators

### Data Export

- [x] T164 Create ExportService in extension/src/services/ExportService.ts
- [x] T165 Implement JSON export functionality (all history data)
- [x] T166 Implement CSV export functionality (formatted for spreadsheets)
- [x] T167 Add export buttons to history page with format selector (JSON/CSV)
- [x] T168 Implement file download logic using Blob and URL.createObjectURL

### Onboarding Flow

- [x] T169 Create Onboarding component in extension/src/pages/options/components/Onboarding.vue
- [x] T170 Implement multi-step wizard (Welcome → Topic Selection → Trigger Config → Done)
- [x] T171 Add welcome message explaining extension purpose and value
- [x] T172 Guide user through initial topic selection (suggest 2-3 topics)
- [x] T173 Guide user through trigger frequency selection with recommendations
- [x] T174 Show completion screen with "Start Learning" button
- [x] T175 Set onboardingCompleted flag in settings after wizard completion
- [x] T176 Implement logic to show onboarding on first install in service worker

### Accessibility (WCAG 2.1 AA)

- [x] T177 Add ARIA labels to all interactive elements across all pages
- [x] T178 Implement keyboard navigation for overlay (Tab, Enter, 1-4 for image tasks)
- [x] T179 Ensure color contrast ratios meet WCAG AA standards (4.5:1 for text)
- [x] T180 Add skip-to-content links for screen readers
- [x] T181 Test keyboard navigation flow through settings, history, statistics pages
- [x] T182 Add focus indicators (visible outlines) for all focusable elements
- [x] T183 Implement ARIA live regions for dynamic content updates (task feedback)

### Dark Mode

- [x] T184 Create dark mode toggle in settings page
- [x] T185 Implement dark mode theme in Tailwind config with dark: variants
- [x] T186 Apply dark mode styles to all overlay components
- [x] T187 Apply dark mode styles to all extension pages (options, history, statistics)
- [x] T188 Save dark mode preference to settings (or detect system preference)
- [x] T189 Apply dark mode class to root element based on preference

### Performance Optimization

- [x] T190 Implement code splitting for extension pages using Vite's dynamic imports
- [x] T191 Lazy load Chart.js only on statistics page
- [x] T192 Optimize Tailwind build with PurgeCSS to remove unused classes
- [x] T193 Implement virtual scrolling for history list if >500 items
- [x] T194 Add image optimization (WebP format, compression) for cached vocabulary images
- [x] T195 Implement service worker caching strategy for frequently used vocabulary tasks
- [x] T196 Profile memory usage and optimize large data structures if needed
- [x] T197 Measure and optimize overlay display time (<200ms target)

### Error Handling & User Feedback

- [x] T198 Create ErrorBoundary component in extension/src/components/ErrorBoundary.vue
- [x] T199 Implement user-friendly error messages for all failure scenarios
- [x] T200 Add toast notifications for success/error feedback using lightweight library
- [x] T201 Implement retry logic for failed API requests with exponential backoff
- [x] T202 Add loading states to all async operations (buttons, page loads)
- [x] T203 Create offline detection and show appropriate message when API unavailable

### Production Build & Deployment

- [ ] T204 Configure production environment variables in backend/.env.production
- [ ] T205 Build production Laravel backend: composer install --optimize-autoloader --no-dev
- [ ] T206 Deploy Laravel backend to hosting service (Railway, Heroku, or VPS)
- [ ] T207 Configure SQLite database for production with proper file permissions
- [ ] T208 Build production extension: npm run build in extension/ directory
- [ ] T209 Create extension icons in 16x16, 32x32, 48x48, 128x128 sizes
- [ ] T210 Create promotional images for Chrome Web Store (1280x800, 440x280)
- [ ] T211 Write extension description and privacy policy for store listing
- [ ] T212 Package extension as .zip for Chrome Web Store submission
- [ ] T213 Submit extension to Chrome Web Store for review
- [ ] T214 Set up error logging and monitoring for production backend
- [ ] T215 Create user documentation in README.md with screenshots

**Acceptance Criteria:**
- [ ] Statistics page shows accurate metrics (streak, words learned, accuracy)
- [ ] Charts visualize progress over time clearly
- [ ] Users can export their data in JSON or CSV format
- [ ] Onboarding wizard appears on first install
- [ ] All pages are keyboard navigable
- [ ] Screen reader can access all content
- [ ] Dark mode works across all pages
- [ ] Extension passes WCAG 2.1 AA audit
- [ ] Bundle size is optimized (<1.5MB total)
- [ ] Extension initialization completes in <100ms
- [ ] Overlay displays in <200ms
- [ ] Error messages are user-friendly, never showing stack traces
- [ ] Extension builds successfully for production
- [ ] Extension can be installed from .zip package

---

## Task Summary

### Total Tasks by Phase

| Phase | Description | Task Count | Duration |
|-------|-------------|------------|----------|
| Phase 1 | Setup & Infrastructure | 26 tasks | 3 days |
| Phase 2 | Foundational Components | 13 tasks | 2-3 days |
| Phase 3 | User Story 1 (MVP) | 30 tasks | 5 days |
| Phase 4 | User Story 2 (Triggers) | 16 tasks | 2 days |
| Phase 5 | User Story 3 (Topics) | 17 tasks | 3 days |
| Phase 6 | User Story 4 (Images) | 20 tasks | 3 days |
| Phase 7 | User Story 5 (Whitelist) | 28 tasks | 2 days |
| Phase 8 | Cross-Cutting & Polish | 61 tasks | 4 days |
| **TOTAL** | **All Phases** | **211 tasks** | **24 days** |

### Tasks by User Story

| User Story | Phase | Task Range | Task Count |
|------------|-------|------------|------------|
| US1 - Basic Learning | Phase 3 | T044-T073 | 30 tasks |
| US2 - Trigger Config | Phase 4 | T074-T089 | 16 tasks |
| US3 - Topic Selection | Phase 5 | T090-T106 | 17 tasks |
| US4 - Image Tasks | Phase 6 | T107-T126 | 20 tasks |
| US5 - Whitelist | Phase 7 | T127-T154 | 28 tasks |
| Setup | Phase 1 | T001-T026 | 26 tasks |
| Foundation | Phase 2 | T027-T043 | 17 tasks |
| Polish | Phase 8 | T155-T215 | 61 tasks |

### Parallelization Opportunities

**Phase 1 (Setup):**
- Backend migrations (T004, T005) can be done in parallel
- Backend models (T007, T008) can be done in parallel
- Backend seeders (T009, T010) can be done in parallel
- **Estimated 30% time savings with 2 developers**

**Phase 2 (Foundation):**
- Storage layer (T038, T039) can be done in parallel with API endpoints (T027-T032)
- **Estimated 20% time savings with 2 developers**

**Phase 3+ (User Stories):**
- Each user story is largely independent after Phase 2 completes
- US2, US3, US4, US5 can potentially be worked on by different developers in parallel
- However, US1 (MVP) should complete first to validate core loop
- **Estimated 40% time savings with 4 developers working on US2-US5 simultaneously**

**Recommended Team Structure:**
- 1 developer: 24 days (sequential)
- 2 developers: ~17 days (with parallelization)
- 4 developers: ~12 days (US1 sequential, then US2-US5 parallel)

---

## Dependencies & Execution Order

### Critical Path (Must Complete in Order)

```
Phase 1 (Setup) → Phase 2 (Foundation) → Phase 3 (US1 - MVP)
```

**Why:** Foundation components (API, service worker, storage) are blocking dependencies for all user stories.

### User Story Dependencies

```
US1 (Basic Learning) ← Must complete FIRST (validates core concept)
    ↓
US2 (Trigger Config) ← Independent, can start after US1
US3 (Topic Selection) ← Independent, can start after US1
US4 (Image Tasks) ← Independent, can start after US1
US5 (Whitelist) ← Independent, can start after US1
```

**Parallel Execution Strategy:**
- Complete US1 first to validate MVP
- After US1 complete, US2-US5 can be worked on in parallel by different developers
- US2 and US5 both modify service worker trigger logic (coordinate carefully)
- US3 and US4 both modify backend task generation (coordinate carefully)

### Within-Phase Dependencies

**Phase 3 (US1):**
```
Backend API (T044-T047) → Service Worker (T048-T051) → Content Script (T052-T063) → History (T064-T073)
```

**Phase 4 (US2):**
```
Settings UI (T074-T083) → Service Worker Updates (T084-T089)
```

**Phase 5 (US3):**
```
Backend Filtering (T098-T100) + Settings UI (T090-T097) → Service Worker Integration (T101-T102) → History Filtering (T103-T106)
```

**Phase 6 (US4):**
```
Backend AI Integration (T107-T113) → Image Component (T114-T120) → Router Logic (T121-T123) → History with Images (T124-T126)
```

**Phase 7 (US5):**
```
Whitelist UI (T127-T133) + Active Hours UI (T134-T139) → Service Worker Logic (T140-T146) → Popup Integration (T147-T150) + Toggle (T151-T154)
```

---

## Suggested MVP Scope (1-Week Sprint)

**Goal:** Deliver core value proposition ASAP for user validation.

**Included:**
- Phase 1: Setup (T001-T026)
- Phase 2: Foundation (T027-T043)
- Phase 3: US1 - Basic Learning (T044-T073)

**Excluded from MVP:**
- US2-US5 (add in subsequent sprints based on feedback)
- Statistics dashboard
- Data export
- Dark mode
- Advanced accessibility features

**MVP Deliverable:**
- Users can install extension
- Overlay appears every 15 minutes with text-based vocabulary task
- Users can complete tasks and view history
- Progress is tracked automatically

**Duration:** 10 days (or 5-6 days with 2 developers)

---

## Testing Strategy (Manual)

**Note:** User explicitly requested no automated testing. Manual testing checklist provided instead.

### Per-Phase Testing

**After Phase 1:**
- [ ] Backend server starts without errors
- [ ] Extension loads in Chrome without console errors
- [ ] Database has seed data

**After Phase 2:**
- [ ] API endpoints return correct responses
- [ ] Settings save and load correctly
- [ ] Service worker installs and stays active

**After Phase 3 (MVP):**
- [ ] Complete end-to-end learning flow works
- [ ] Overlay triggers at correct interval
- [ ] Task completion saves to history
- [ ] History page displays learned words

**After Phase 4:**
- [ ] Trigger configuration changes take effect
- [ ] Page-count trigger works correctly

**After Phase 5:**
- [ ] Topic selection filters tasks correctly
- [ ] History filters by topic

**After Phase 6:**
- [ ] Image tasks display and work correctly
- [ ] Multiple choice validation is accurate

**After Phase 7:**
- [ ] Whitelist prevents overlay on specified sites
- [ ] Active hours work correctly
- [ ] Master toggle disables extension

**After Phase 8:**
- [ ] Statistics calculations are accurate
- [ ] Data export produces valid files
- [ ] Onboarding guides new users
- [ ] Accessibility features work with keyboard/screen reader
- [ ] Dark mode toggles correctly
- [ ] Performance meets targets (<100ms init, <200ms overlay)

### Cross-Browser Testing

- [ ] Test on Chrome 88+
- [ ] Test on Edge 88+

### Performance Testing

- [ ] Measure extension initialization time (target: <100ms)
- [ ] Measure overlay display latency (target: <200ms)
- [ ] Profile memory usage during 1-hour session (target: <50MB)
- [ ] Measure bundle sizes (target: <1.5MB total)
- [ ] Test page load impact (target: <50ms added)

---

## Implementation Strategy

### Incremental Delivery Approach

1. **Week 1: MVP (Phase 1-3)**
   - Focus on core learning loop
   - Deploy internally for team testing
   - Validate concept and gather feedback

2. **Week 2: Enhanced Control (Phase 4-5)**
   - Add trigger configuration
   - Add topic selection
   - Deploy to small beta group (10-20 users)

3. **Week 3: Visual Learning (Phase 6-7)**
   - Add image recognition tasks
   - Add whitelist/schedule control
   - Expand beta to 50-100 users

4. **Week 4: Production Polish (Phase 8)**
   - Add statistics and export
   - Complete accessibility and dark mode
   - Optimize performance
   - Prepare for public launch

### Risk Mitigation

**Risk: AI API costs exceed budget**
- Mitigation: Implement aggressive caching (T111), use pre-seeded vocabulary as primary source
- Fallback: Disable image generation temporarily, use only cached images

**Risk: Users find overlay too intrusive**
- Mitigation: Start with conservative defaults (15 min interval), provide easy disable toggle (T151-T154)
- Fallback: Make overlay dismissible with "Snooze for 1 hour" option

**Risk: Browser API changes break extension**
- Mitigation: Use only stable Manifest V3 APIs, follow Chrome extension best practices
- Fallback: Abstract browser APIs behind interfaces for easy updates

**Risk: Performance targets not met**
- Mitigation: Profile early and often (T190-T197), optimize bundle size proactively
- Fallback: Reduce features, simplify UI if necessary

---

## Notes

### Constitution Compliance

- **Code Quality:** TypeScript types enforced, ESLint configured, single-purpose functions with clear file paths
- **Testing:** Explicitly waived by user request - manual testing checklist provided instead
- **UX Consistency:** Tailwind design system, WCAG 2.1 AA accessibility tasks included
- **Performance:** Performance optimization tasks and targets defined in Phase 8

### Technology Stack Summary

**Extension:**
- Manifest V3, Vue 3, TypeScript, Vite, Tailwind CSS
- Libraries: CRXJS, axios, Chart.js, date-fns, Dexie.js
- Storage: chrome.storage.sync/local, IndexedDB

**Backend:**
- Laravel 11, SQLite
- AI: OpenAI GPT-4, DALL-E 3 (with Gemini fallback)

### File Path Conventions

- Extension source: `extension/src/`
- Backend source: `backend/app/`
- Database migrations: `backend/database/migrations/`
- API routes: `backend/routes/api.php`
- Vue components: `.vue` files in component directories
- Services: `*Service.ts` or `*Service.php` files

---

_This task breakdown adheres to project constitution v1.0.0_

**Total Tasks:** 211  
**Estimated Duration:** 24 days (1 developer) or 12 days (4 developers with parallelization)  
**MVP Duration:** 10 days (Phase 1-3 only)

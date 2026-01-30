# Implementation Plan: Learn to Unlock - English Vocabulary Extension

**Constitution Version:** 1.0.0

**Created:** 2026-01-22

**Last Updated:** 2026-01-22

**Status:** Draft

---

## Constitution Compliance Checklist

Before proceeding, verify alignment with project constitution principles:

- [x] **Code Quality Excellence:** TypeScript enforces type safety, ESLint + Prettier for code standards, Vue 3 Composition API promotes clean component architecture
- [ ] **Testing Discipline:** User explicitly requested no testing implementation (deviation from constitution requires documented justification)
- [x] **User Experience Consistency:** Tailwind CSS enables design system, WCAG 2.1 AA compliance through semantic HTML and ARIA labels, dark mode support via Tailwind
- [x] **Performance Standards:** Vite for fast builds, Vue 3 performance optimizations, Manifest V3 service workers for efficient background processing

**Constitution Deviation Justification:**
- **Testing Principle Waived:** User has explicitly requested "Không cần tạo Testing" (No need to create testing). This is a conscious decision for rapid prototyping phase. Testing infrastructure should be added before production release.

---

## Feature Overview

### Summary

Learn to Unlock is a browser extension that combines English vocabulary learning with daily web browsing habits. It displays a full-screen overlay that temporarily blocks website access until the user completes an AI-generated vocabulary learning task. Tasks include text input (typing words) or image recognition (identifying AI-generated illustrations). The system tracks learning progress and allows topic customization.

### Scope

**In Scope:**
- Chrome/Edge browser extension (Manifest V3)
- Full-screen overlay with learning tasks
- AI vocabulary generation via Laravel backend
- Topic selection and management
- Learning history tracking with statistics
- Trigger configuration (time-based and page-count)
- Website whitelist/blacklist
- Settings and onboarding UI
- Dark mode support

**Out of Scope:**
- Automated testing (per user request)
- Firefox/Safari compatibility (v1.0)
- Social features or multi-user accounts
- Grammar/pronunciation teaching
- Mobile browser support
- Browser sync across devices (v1.0 - will use local storage only)

---

## Technical Design

### Architecture

**Extension Architecture (Manifest V3):**

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser Extension                         │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────┐         ┌──────────────────┐           │
│  │  Service Worker│◄────────┤  Content Script  │           │
│  │  (Background)  │         │  (Vue 3 Overlay) │           │
│  └───────┬────────┘         └──────────────────┘           │
│          │                                                   │
│          │  ┌──────────────────────────────────┐           │
│          └──┤  Extension Pages (Vue 3)         │           │
│             │  - Options/Settings              │           │
│             │  - History                       │           │
│             │  - Statistics Dashboard          │           │
│             │  - Onboarding                    │           │
│             └──────────────────────────────────┘           │
│                          │                                   │
└──────────────────────────┼───────────────────────────────────┘
                           │
                           │ HTTP/REST API
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    Laravel 11 Backend                        │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐      ┌──────────────────┐             │
│  │  API Controllers│◄─────┤  Vocabulary      │             │
│  │                 │      │  Service         │             │
│  └────────┬────────┘      └──────────────────┘             │
│           │                                                  │
│           │  ┌──────────────────────────────────┐          │
│           └──┤  AI Integration Service          │          │
│              │  - OpenAI/Gemini API             │          │
│              │  - Image Generation (DALL-E 3)   │          │
│              └──────────────────────────────────┘          │
│                          │                                   │
│              ┌───────────▼───────────┐                     │
│              │   SQLite Database     │                     │
│              │   - Vocabulary Words  │                     │
│              │   - Topics            │                     │
│              │   - Learning Sessions │                     │
│              └───────────────────────┘                     │
└─────────────────────────────────────────────────────────────┘
```

### Key Components

#### 1. **Service Worker (Background Script)**
   - Purpose: Manages extension lifecycle, trigger logic, alarms, and API communication
   - Location: `src/background/service-worker.ts`
   - Dependencies: 
     - Chrome Extension APIs (alarms, storage, tabs, webNavigation)
     - Axios for HTTP requests
   - Responsibilities:
     - Time-based trigger scheduling (chrome.alarms)
     - Page navigation tracking for page-count triggers
     - Vocabulary task fetching from backend API
     - Message passing coordination with content scripts

#### 2. **Content Script (Overlay Injection)**
   - Purpose: Injects and controls the full-screen learning overlay on webpages
   - Location: `src/content/index.ts` (entry point), `src/content/App.vue` (Vue app)
   - Dependencies:
     - Vue 3 (runtime-only build)
     - Tailwind CSS
     - chrome.runtime for messaging
   - Responsibilities:
     - Receives trigger messages from service worker
     - Creates shadow DOM to isolate overlay styles
     - Renders Vue-based learning task UI
     - Validates user input and communicates results back
     - Dismisses overlay on correct answer

#### 3. **Learning Task Component**
   - Purpose: Displays vocabulary tasks (text input or image recognition)
   - Location: `src/content/components/LearningTask.vue`
   - Dependencies:
     - Vue 3 Composition API
     - Tailwind CSS
   - Responsibilities:
     - Renders task based on type (text-input vs image-recognition)
     - Handles user input and validation
     - Provides visual feedback (success/error states)
     - Emits completion events

#### 4. **Options/Settings Page**
   - Purpose: Extension configuration interface
   - Location: `src/pages/options/` (Vue SPA)
   - Dependencies:
     - Vue 3 + Vue Router
     - Tailwind CSS
     - chrome.storage API
   - Responsibilities:
     - Topic selection grid
     - Trigger interval/page-count configuration
     - Whitelist/blacklist management
     - Active hours scheduling
     - Enable/disable toggle
     - Dark mode preference

#### 5. **Learning History Page**
   - Purpose: Display and filter learned vocabulary
   - Location: `src/pages/history/` (Vue SPA)
   - Dependencies:
     - Vue 3 + Vue Router
     - Chart.js for visualizations
     - date-fns for date filtering
   - Responsibilities:
     - Chronological word list with pagination
     - Filter by topic, date range, performance
     - Word detail cards with definitions and images
     - Export history data (JSON/CSV)

#### 6. **Statistics Dashboard**
   - Purpose: Visualize learning progress and metrics
   - Location: `src/pages/statistics/` (Vue SPA)
   - Dependencies:
     - Vue 3
     - Chart.js
     - Tailwind CSS
   - Responsibilities:
     - Learning streak calendar
     - Words learned graphs (daily/weekly/monthly)
     - Topic distribution pie chart
     - Accuracy rate trends
     - Goal progress indicators

#### 7. **Laravel API Backend**
   - Purpose: Vocabulary generation and AI integration
   - Location: `backend/` (separate Laravel project)
   - Dependencies:
     - Laravel 11
     - SQLite database
     - OpenAI/Gemini SDK
   - Responsibilities:
     - API endpoints for vocabulary tasks
     - AI service integration (GPT-4 for content, DALL-E 3 for images)
     - Vocabulary database seeding and management
     - Topic categorization
     - Image caching and CDN integration

### Data Flow

**Trigger Flow:**
```
1. Service Worker detects trigger (time alarm or page navigation)
2. Service Worker checks whitelist/active hours settings
3. If allowed, Service Worker fetches vocabulary task from Laravel API
4. Service Worker sends message to Content Script on active tab
5. Content Script creates shadow DOM and renders Vue overlay
6. User completes task → Content Script validates answer
7. If correct, Content Script records to chrome.storage.local (history)
8. Content Script dismisses overlay and notifies Service Worker
```

**Settings Persistence Flow:**
```
1. User updates settings in Options Page
2. Vue component saves to chrome.storage.sync
3. chrome.storage.onChanged event triggers in Service Worker
4. Service Worker updates internal state (trigger intervals, whitelist)
```

**History Query Flow:**
```
1. User opens History Page
2. Vue component reads from chrome.storage.local (IndexedDB wrapper)
3. Apply client-side filters (topic, date range)
4. Render paginated results with Chart.js visualizations
```

---

## Implementation Phases

### Phase 1: Project Setup & Infrastructure (Week 1)

**Duration:** 3-5 days

**Tasks:**
1. Initialize Vite + TypeScript + Vue 3 project with CRXJS plugin
2. Configure Tailwind CSS with design tokens (colors, spacing, typography)
3. Set up ESLint + Prettier with Vue/TypeScript rules
4. Create Manifest V3 configuration file
5. Initialize Laravel 11 backend with SQLite database
6. Set up CORS middleware for extension origin
7. Create basic project structure (folders for background, content, pages)
8. Configure Vite build for multiple entry points (service worker, content script, pages)

**Deliverables:**
- Vite project with hot reload for development
- Extension manifest with required permissions
- Laravel API scaffolding with SQLite
- Tailwind design system configured
- Development environment ready

### Phase 2: Backend API Development (Week 1-2)

**Duration:** 5-7 days

**Tasks:**
1. Design SQLite database schema (topics, vocabulary, word_banks)
2. Create Laravel migrations and seeders
3. Seed initial vocabulary database (1000+ words across 10 topics)
4. Implement VocabularyController with endpoints:
   - `POST /api/tasks/generate` - Generate vocabulary task
   - `GET /api/topics` - List available topics
   - `GET /api/vocabulary/{topic}` - Get words by topic
5. Integrate OpenAI/Gemini API for dynamic content generation
6. Integrate DALL-E 3 for image generation (with fallback to cached images)
7. Implement caching layer for generated images (filesystem/S3)
8. Add rate limiting to API endpoints

**Deliverables:**
- RESTful API with OpenAPI documentation
- Vocabulary database with 1000+ words
- AI integration for text and image generation
- Image caching system
- API authentication (optional: API keys for extension)

### Phase 3: Service Worker & Core Logic (Week 2)

**Duration:** 4-6 days

**Tasks:**
1. Implement Service Worker with Manifest V3 patterns
2. Create alarm-based trigger system (chrome.alarms API)
3. Implement page navigation tracking (chrome.webNavigation API)
4. Build whitelist/blacklist URL pattern matching
5. Implement active hours checking logic
6. Create API client for backend communication (with retry logic)
7. Set up message passing between service worker and content scripts
8. Implement chrome.storage wrappers for settings and history

**Deliverables:**
- Functional service worker with trigger logic
- Settings persistence and retrieval
- API integration with error handling
- Message passing infrastructure

### Phase 4: Content Script & Overlay (Week 2-3)

**Duration:** 5-7 days

**Tasks:**
1. Create content script entry point with shadow DOM setup
2. Build Vue 3 app for overlay (isolated from page styles)
3. Implement LearningTask component (text input variant)
4. Implement LearningTask component (image recognition variant)
5. Add input validation and feedback animations (shake, checkmark)
6. Create loading states during task generation
7. Implement overlay dismissal animation
8. Add keyboard navigation (Tab, Enter)
9. Style overlay with Tailwind (responsive, dark mode)

**Deliverables:**
- Full-screen overlay injection system
- Two task type components (text + image)
- Smooth animations and transitions
- Keyboard accessible overlay

### Phase 5: Settings/Options Page (Week 3)

**Duration:** 4-5 days

**Tasks:**
1. Create Vue SPA for options page (chrome-extension://options.html)
2. Build topic selection grid component
3. Implement trigger configuration controls (sliders/dropdowns)
4. Create whitelist/blacklist management UI (add/remove URLs)
5. Build active hours time picker
6. Add enable/disable master toggle
7. Implement settings save/load with chrome.storage.sync
8. Create onboarding flow for first-time users
9. Add dark mode toggle with system preference detection

**Deliverables:**
- Fully functional settings page
- Onboarding wizard
- Persistent configuration
- Dark mode support

### Phase 6: History & Statistics Pages (Week 3-4)

**Duration:** 5-7 days

**Tasks:**
1. Create History page Vue SPA
2. Implement IndexedDB wrapper for history storage
3. Build word list component with pagination (vue-virtual-scroller)
4. Create filter controls (topic, date range, performance)
5. Design word detail card component
6. Build Statistics Dashboard page
7. Integrate Chart.js for visualizations (line, bar, pie charts)
8. Implement streak calculation logic
9. Add export functionality (JSON/CSV download)
10. Create responsive layouts for both pages

**Deliverables:**
- Learning history browser with filters
- Statistics dashboard with charts
- Data export capability
- Responsive UI for all screen sizes

### Phase 7: Polish & Optimization (Week 4)

**Duration:** 3-5 days

**Tasks:**
1. Implement error boundaries in Vue components
2. Add user-friendly error messages throughout
3. Optimize bundle size (code splitting, lazy loading)
4. Add loading skeletons for async operations
5. Implement success animations (confetti, encouraging messages)
6. Optimize image loading (WebP format, lazy loading)
7. Add analytics tracking (optional, privacy-preserving)
8. Create extension icons and promotional images
9. Write user documentation (README, in-app help)
10. Perform accessibility audit (WCAG 2.1 AA)

**Deliverables:**
- Optimized production build
- Polished user experience
- Complete documentation
- Accessibility compliance verified

### Phase 8: Deployment & Distribution (Week 4)

**Duration:** 2-3 days

**Tasks:**
1. Build production extension package (Vite build)
2. Deploy Laravel backend to hosting service (Railway, Heroku, or VPS)
3. Set up production SQLite database
4. Configure environment variables and secrets
5. Create Chrome Web Store listing (screenshots, description)
6. Submit extension for review
7. Set up backend monitoring and logging
8. Create user feedback mechanism

**Deliverables:**
- Published Chrome extension
- Production backend deployment
- Store listing with assets
- Monitoring infrastructure

---

## Testing Strategy

**Note:** User has explicitly requested no testing implementation. However, manual testing checklist is provided for quality assurance:

### Manual Testing Checklist

**Core Functionality:**
- [ ] Fresh install triggers onboarding flow
- [ ] Topic selection persists across sessions
- [ ] Time-based trigger fires at configured interval
- [ ] Page-count trigger fires after N pages
- [ ] Text input task displays correctly with definition
- [ ] Image recognition task displays with 4 choices
- [ ] Correct answer dismisses overlay
- [ ] Incorrect answer shows retry prompt
- [ ] Whitelist prevents overlay on specified sites
- [ ] Active hours prevent triggers outside schedule

**UI/UX:**
- [ ] Overlay is responsive on different screen sizes
- [ ] Dark mode works across all pages
- [ ] Keyboard navigation works (Tab, Enter, 1-4 for image tasks)
- [ ] Animations are smooth (no jank)
- [ ] Loading states appear during API calls
- [ ] Error messages are user-friendly

**Performance:**
- [ ] Extension initialization completes in <100ms
- [ ] Overlay displays in <200ms after trigger
- [ ] Memory usage stays under 50MB
- [ ] Page load impact is <50ms

**Cross-Browser:**
- [ ] Works in Chrome 88+
- [ ] Works in Edge 88+

**Data Persistence:**
- [ ] Settings persist after browser restart
- [ ] Learning history is retained
- [ ] Statistics update correctly

---

## Performance Impact Analysis

**Estimated Impact:**

- **Bundle Size:** 
  - Service Worker: ~80 KB (minified)
  - Content Script + Vue Runtime: ~150 KB (minified)
  - Options Page: ~200 KB (minified, code-split)
  - History Page: ~250 KB (with Chart.js)
  - Total Extension Size: ~1.5 MB (with assets)

- **Memory:**
  - Service Worker Idle: ~5 MB
  - Content Script Injected: ~15 MB (Vue runtime + overlay)
  - Options Page Open: ~25 MB
  - History Page Open: ~30 MB (with charts)
  - Total Peak: ~45 MB (within 50 MB target)

- **Init Time:**
  - Service Worker Install: ~50ms
  - Content Script Injection: ~30ms
  - Overlay Display: ~150ms (including Vue mount)
  - Total Init: ~80ms (within 100ms target)

**Mitigation Strategies:**

1. **Bundle Size Optimization:**
   - Use Vue production build (runtime-only)
   - Enable Vite code splitting for pages
   - Lazy load Chart.js only on statistics page
   - Compress assets with gzip/brotli
   - Tree-shake unused Tailwind classes

2. **Memory Optimization:**
   - Destroy Vue overlay instance after dismissal
   - Use WeakMap for component caching
   - Implement pagination for history (50 items per page)
   - Limit IndexedDB cache size (max 1000 history entries)

3. **Performance Optimization:**
   - Use Vue 3 Composition API for better performance
   - Implement virtual scrolling for long lists
   - Preload common vocabulary tasks in service worker
   - Use Web Workers for heavy computations
   - Optimize Tailwind build (PurgeCSS)

---

## UX Considerations

### User Flows

**Primary Flow: Encountering Learning Task**
1. User browses normally → trigger fires (time or page-count)
2. Full-screen overlay fades in smoothly (300ms)
3. Task displays with clear instructions and progress indicator
4. User completes task → visual feedback (shake for wrong, checkmark for correct)
5. Overlay fades out → user continues browsing

**Secondary Flow: Configuring Settings**
1. User clicks extension icon → popup shows quick actions
2. User clicks "Settings" → opens options page in new tab
3. User selects topics of interest (checkboxes)
4. User adjusts trigger frequency (slider: 5-30 min)
5. User adds whitelist sites (banking, work domains)
6. Settings auto-save → confirmation message

**Tertiary Flow: Reviewing History**
1. User opens History page from extension popup
2. Chronological list displays with word cards
3. User applies filter (e.g., "Last 7 days" + "Business topic")
4. Results update instantly with smooth transition
5. User clicks word card → expands with full details and image

### Accessibility

- [x] **Keyboard navigation supported:**
  - Tab through all interactive elements
  - Enter to submit answers
  - 1-4 number keys for image task choices
  - ESC to open settings (not to close overlay - by design)

- [x] **Screen reader compatible:**
  - Semantic HTML (button, input, label elements)
  - ARIA labels for all icons and images
  - ARIA live regions for task feedback
  - Proper heading hierarchy (h1 → h2 → h3)

- [x] **Color contrast meets WCAG 2.1 AA:**
  - Text contrast ratio ≥ 4.5:1
  - Interactive elements contrast ratio ≥ 3:1
  - Verified with Tailwind's built-in contrast utilities

### Design System Compliance

- [x] **Uses approved UI components:**
  - Create reusable Vue components for buttons, inputs, cards
  - Establish component library (Button.vue, Input.vue, Card.vue, Badge.vue)
  - Document component props and usage

- [x] **Follows spacing/typography standards:**
  - Tailwind spacing scale (4px base: space-1 = 4px, space-2 = 8px, etc.)
  - Typography scale (text-sm, text-base, text-lg, text-xl, text-2xl)
  - Consistent font families (Inter for UI, system fonts fallback)

- [x] **Supports dark mode:**
  - Tailwind dark: classes for all components
  - Dark mode triggered by system preference or manual toggle
  - Dark palette: gray-900 background, gray-100 text, accent colors adjusted

---

## Risks & Mitigations

| Risk | Severity | Mitigation |
|------|----------|------------|
| AI API rate limiting or downtime | High | Implement fallback to pre-generated vocabulary database, cache generated content aggressively, add retry logic with exponential backoff |
| Browser API changes (Manifest V3 updates) | Medium | Follow Chrome extension best practices, subscribe to Chrome developer updates, abstract browser APIs behind interfaces for easy updates |
| User disables extension due to annoyance | High | Provide flexible trigger configuration, smart default intervals (15 min), easy whitelist management, clear value proposition in onboarding |
| Overlay fails to display on certain sites | Medium | Test on popular websites, use shadow DOM for style isolation, add fallback rendering modes, provide user feedback mechanism to report issues |
| Image generation cost exceeds budget | Medium | Cache all generated images, use lower-cost AI model for images, implement hybrid approach (curated images + AI generation), monitor usage and adjust |
| Large bundle size impacts installation | Low | Aggressive code splitting, lazy loading, tree-shaking, optimize dependencies, use Vue production build |
| Cross-browser compatibility issues | Medium | Focus on Chrome/Edge for v1.0, use standardized WebExtension APIs, avoid browser-specific features |
| Privacy concerns from users | High | Clear privacy policy, no browsing history tracking, local data storage, opt-out analytics, open-source transparency |

---

## Dependencies & Blockers

**External Dependencies:**
- OpenAI/Gemini API access and API keys (setup required before backend testing)
- Image hosting/CDN service for generated images (optional: use Laravel storage)
- Chrome Web Store developer account ($5 one-time fee)
- Web hosting for Laravel backend (Railway, Heroku, or VPS)

**Technical Blockers:**
- AI API quota limits may restrict development testing → use mocked responses
- Chrome Web Store review process (1-3 days) → prepare submission materials early
- Laravel backend deployment configuration → document setup process

**Knowledge Gaps:**
- Team familiarity with Manifest V3 service workers → research and documentation needed
- Vue 3 Composition API patterns → training or pair programming
- Chrome extension security model → review Chrome security best practices

---

## Success Criteria

- [x] **Core Functionality:**
  - [ ] Overlay triggers at configured intervals
  - [ ] Both task types (text + image) work correctly
  - [ ] User can complete tasks and access websites
  - [ ] Settings persist across browser restarts
  - [ ] Learning history is tracked accurately

- [x] **Constitution Compliance:**
  - [x] Code Quality: TypeScript + ESLint enforced
  - [ ] Testing: Explicitly waived by user request (requires justification before production)
  - [x] UX Consistency: Tailwind design system, WCAG 2.1 AA accessibility
  - [x] Performance: <100ms init, <200ms overlay, <50MB memory

- [x] **User Value:**
  - [ ] Users complete at least 3 tasks per day (avg)
  - [ ] 90%+ task completion rate (users don't disable extension)
  - [ ] Positive feedback on learning effectiveness
  - [ ] 60%+ retention after 30 days

- [x] **Technical Quality:**
  - [ ] Extension passes Chrome Web Store review
  - [ ] No console errors in production build
  - [ ] Performance budgets met (bundle size, memory, init time)
  - [ ] Accessibility audit passes (WCAG 2.1 AA)

---

## Rollout Plan

### Release Strategy

**Phase 1: Private Beta (Week 5)**
- Distribute unpacked extension to 10-20 beta testers
- Collect feedback via Google Form
- Monitor usage analytics (if opt-in)
- Fix critical bugs

**Phase 2: Public Beta (Week 6)**
- Submit to Chrome Web Store as "Beta" version
- Limited marketing (friends, social media)
- Iterate based on user feedback
- Refine onboarding flow

**Phase 3: General Availability (Week 7)**
- Remove "Beta" label
- Publish on Chrome Web Store
- Create marketing materials (landing page, demo video)
- Monitor reviews and support requests

### Monitoring

**Metrics to track:**
- Installation count and uninstall rate
- Task completion rate
- Average tasks per user per day
- Most popular topics
- Whitelist usage patterns
- API error rates and response times
- Extension crash reports

**Alert thresholds:**
- API error rate > 5% → investigate backend
- Task completion rate < 80% → improve UX
- Extension crashes > 0.5% sessions → debug
- Uninstall rate > 20% in first week → reassess value proposition

### Rollback Plan

**If critical issues arise:**
1. **Extension Issues:** Remove from Chrome Web Store immediately
2. **API Issues:** Switch to fallback vocabulary database (cached content only)
3. **Performance Issues:** Disable image tasks temporarily, use text-only
4. **User Complaints:** Add emergency disable toggle in popup (pauses all triggers for 24h)

**Recovery Steps:**
1. Identify root cause from error logs/user reports
2. Fix in development environment
3. Test thoroughly with beta users
4. Submit updated version to Chrome Web Store
5. Communicate with users via extension updates page

---

_This plan adheres to project constitution v1.0.0_

**Note on Testing Deviation:** User has explicitly requested no automated testing implementation. This is acceptable for initial prototype and MVP phase, but comprehensive testing should be added before production release to ensure code quality and prevent regressions. Current manual testing checklist provides minimum quality assurance.

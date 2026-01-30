export interface ExtensionSettings {
  // Core settings
  enabled: boolean

  // Topic preferences
  selectedTopics: string[]

  // Trigger configuration
  triggerMode: 'time' | 'pageCount' | 'both'
  triggerInterval: number
  triggerPageCount: number

  // Schedule configuration
  activeHoursEnabled: boolean
  activeHoursStart: string
  activeHoursEnd: string

  // Whitelist/Blacklist
  whitelist: string[]
  blacklistMode: boolean

  // UI preferences
  darkMode: boolean | 'system'
  language: string

  // Feature flags
  imageTasks: boolean
  pronunciation: boolean
  taskTypePreference: 'all-text' | 'all-image' | 'mixed'

  // Version tracking
  version: string
  onboardingCompleted: boolean
}

/**
 * Default settings values
 */
export const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: true,
  selectedTopics: ['general', 'daily-life'],
  triggerMode: 'time',
  triggerInterval: 5,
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
  taskTypePreference: 'mixed',
  version: '1.0.0',
  onboardingCompleted: false,
}

/**
 * Vocabulary Task
 */
export interface VocabularyTask {
  // Identifiers
  id: string
  wordId: number

  // Content
  word: string
  definition: string
  definitionVi?: string
  exampleSentence: string

  // Metadata
  topic: string
  topicName: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'

  // Task configuration
  taskType: 'text-input' | 'image-recognition'

  // Image recognition specific
  imageUrl?: string
  multipleChoiceOptions?: string[]
  correctAnswerIndex?: number

  // Validation
  correctAnswer: string
  caseSensitive: boolean

  // Timestamps
  createdAt: string
  expiresAt?: string
}

/**
 * Learning History Entry (IndexedDB)
 */
export interface HistoryEntry {
  // Primary key
  id?: number

  // Task reference
  taskId: string
  wordId: number
  word: string

  // Content (stored for offline viewing)
  definition: string
  exampleSentence: string
  imageUrl?: string

  // Metadata
  topic: string
  topicName: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  taskType: 'text-input' | 'image-recognition'

  // Performance metrics
  completedAt: string
  attemptsRequired: number
  correctOnFirstTry: boolean
  timeSpent: number

  // Session tracking
  sessionId: string
  triggerType: 'time' | 'pageCount'
}

/**
 * Learning Statistics (Aggregated)
 */
export interface LearningStatistics {
  // Overall metrics
  totalWordsLearned: number
  totalTasksCompleted: number
  currentStreak: number
  longestStreak: number

  // Performance metrics
  averageAccuracy: number
  firstTrySuccessRate: number
  averageTimePerTask: number

  // Topic breakdown
  topicStats: Record<
    string,
    {
      wordsLearned: number
      tasksCompleted: number
      accuracy: number
    }
  >

  // Difficulty breakdown
  difficultyStats: {
    beginner: { count: number; accuracy: number }
    intermediate: { count: number; accuracy: number }
    advanced: { count: number; accuracy: number }
  }

  // Daily activity (last 30 days)
  dailyActivity: Array<{
    date: string
    tasksCompleted: number
    wordsLearned: number
  }>

  // Timestamps
  lastUpdated: string
  firstTaskDate?: string
}

// ============================================================================
// Backend Data Models
// ============================================================================

/**
 * Topic (Backend)
 */
export interface Topic {
  id: number
  name: string
  slug: string
  description?: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  icon?: string
  wordCount?: number
  vocabularyCount?: number
  createdAt?: string
  updatedAt?: string
}

/**
 * Vocabulary Word (Backend)
 */
export interface Vocabulary {
  id: number
  topicId: number
  word: string
  definition: string
  definitionVi?: string
  exampleSentence: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  imageUrl?: string
  imagePrompt?: string
  cachedAt?: string
  multipleChoiceOptions?: string[]
  usageCount: number
  lastUsedAt?: string
  createdAt?: string
  updatedAt?: string
}

// ============================================================================
// API Response Types
// ============================================================================

/**
 * API Health Response
 */
export interface HealthResponse {
  status: 'ok' | 'error'
  service: string
  timestamp: string
}

/**
 * API Error Response
 */
export interface ApiError {
  error: string
  message: string
  code?: string
  details?: Record<string, any>
}

/**
 * Topics List Response
 */
export interface TopicsListResponse {
  data: Topic[]
  meta?: {
    total: number
  }
}

/**
 * Topic Detail Response
 */
export interface TopicDetailResponse {
  data: Topic
}

/**
 * Vocabulary List Response
 */
export interface VocabularyListResponse {
  data: Vocabulary[]
  meta?: {
    total: number
    page: number
    perPage: number
  }
}

/**
 * Vocabulary Detail Response
 */
export interface VocabularyDetailResponse {
  data: Vocabulary
}

/**
 * Task Generation Request
 */
export interface TaskGenerationRequest {
  topics: string[]
  difficulty?: 'beginner' | 'intermediate' | 'advanced'
  taskType?: 'text-input' | 'image-recognition' | 'multiple-choice'
  excludeWords?: number[]
}

/**
 * Task Generation Response
 */
export interface TaskGenerationResponse {
  data: VocabularyTask
}

/**
 * Task Submission Request
 */
export interface TaskSubmissionRequest {
  taskId: string
  answer: string
}

/**
 * Task Submission Response
 */
export interface TaskSubmissionResponse {
  correct: boolean
  correctAnswer?: string
  feedback?: string
}

// ============================================================================
// UI/Component Types
// ============================================================================

/**
 * Overlay State
 */
export interface OverlayState {
  visible: boolean
  task: VocabularyTask | null
  loading: boolean
  error: string | null
  attempts: number
  startTime: number | null
}

/**
 * Message Types for extension messaging
 */
export type MessageType =
  | 'SHOW_OVERLAY'
  | 'HIDE_OVERLAY'
  | 'TASK_COMPLETED'
  | 'TASK_SKIPPED'
  | 'SETTINGS_UPDATED'
  | 'FETCH_TASK'
  | 'CONTENT_SCRIPT_READY'

export interface ExtensionMessage<T = any> {
  type: MessageType
  payload?: T
}

/**
 * Tab State
 */
export interface TabState {
  tabId: number
  url: string
  pageCount: number
  lastVisit: number
  sessionId: string
}

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Time period for statistics
 */
export type TimePeriod = 'today' | 'week' | 'month' | 'all'

/**
 * Sort options
 */
export type SortOrder = 'asc' | 'desc'

/**
 * Filter options for history
 */
export interface HistoryFilter {
  topic?: string
  difficulty?: 'beginner' | 'intermediate' | 'advanced'
  taskType?: 'text-input' | 'image-recognition'
  dateFrom?: string
  dateTo?: string
  correctOnFirstTry?: boolean
}

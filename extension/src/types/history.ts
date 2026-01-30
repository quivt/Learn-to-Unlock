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
 * Session statistics stored in chrome.storage.local
 */
export interface SessionStatistics {
  // Current session
  currentSessionId: string
  sessionStartTime: string
  wordsLearnedToday: number
  currentStreak: number
  lastTaskTimestamp: string

  // All-time statistics
  totalWordsLearned: number
  totalTimeSpent: number
  totalAttempts: number
  averageAttemptsPerWord: number
  averageTimePerWord: number
  correctOnFirstTryCount: number
  correctOnFirstTryRate: number

  // Streak tracking
  longestStreak: number
  lastActiveDate: string

  // Topic breakdown
  topicStatistics: Record<
    string,
    {
      wordsLearned: number
      timeSpent: number
      correctOnFirstTry: number
    }
  >
}

/**
 * History query filters
 */
export interface HistoryFilters {
  topic?: string
  difficulty?: 'beginner' | 'intermediate' | 'advanced'
  taskType?: 'text-input' | 'image-recognition'
  correctOnFirstTry?: boolean
  dateFrom?: string
  dateTo?: string
  searchTerm?: string
}

/**
 * Pagination options for history queries
 */
export interface HistoryPagination {
  page: number
  pageSize: number
  sortBy?: 'completedAt' | 'word' | 'timeSpent' | 'attemptsRequired'
  sortOrder?: 'asc' | 'desc'
}

/**
 * History query result
 */
export interface HistoryResult {
  entries: HistoryEntry[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}

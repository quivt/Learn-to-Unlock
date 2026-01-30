import type { ExtensionSettings } from '../types/settings'

/**
 * Default extension settings
 */
export const DEFAULT_SETTINGS: ExtensionSettings = {
  enabled: true,
  selectedTopics: ['general', 'daily-life'],
  triggerMode: 'time',
  triggerInterval: 5, // change to 1 for testing
  triggerPageCount: 10,
  activeHoursEnabled: false,
  activeHoursStart: '09:00',
  activeHoursEnd: '17:00',
  whitelist: [],
  blacklistMode: false,
  darkMode: 'system',
  language: 'en',
  descriptionLanguage: 'en',
  imageTasks: true,
  pronunciation: true,
  taskTypePreference: 'mixed',
  version: '1.0.0',
  onboardingCompleted: false,
}

/**
 * Storage keys for chrome.storage
 */
export const STORAGE_KEYS = {
  SETTINGS: 'settings',
  SELECTED_TOPICS: 'selectedTopics',
  WHITELIST: 'whitelist',
  BLACKLIST: 'blacklist',
  STATISTICS: 'statistics',
  LAST_TASK_TIME: 'lastTaskTime',
  TASK_COUNT: 'taskCount',
  SESSION_ID: 'sessionId',
} as const

/**
 * IndexedDB database name and version
 */
export const DB_CONFIG = {
  NAME: 'LearnToUnlockDB',
  VERSION: 1,
  STORES: {
    HISTORY: 'history',
    STATISTICS: 'statistics',
  },
} as const

/**
 * API configuration
 */
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
} as const

/**
 * Overlay configuration
 */
export const OVERLAY_CONFIG = {
  Z_INDEX: 2147483647,
  ANIMATION_DURATION: 300, // ms
  TASK_TIMEOUT: 300000, // 5 minutes
} as const

/**
 * Difficulty levels
 */
export const DIFFICULTY_LEVELS = ['beginner', 'intermediate', 'advanced'] as const
export type DifficultyLevel = typeof DIFFICULTY_LEVELS[number]

/**
 * Task types
 */
export const TASK_TYPES = ['text-input', 'image-recognition'] as const
export type TaskType = typeof TASK_TYPES[number]

/**
 * Trigger modes
 */
export const TRIGGER_MODES = ['time', 'pageCount', 'both'] as const
export type TriggerMode = typeof TRIGGER_MODES[number]

/**
 * Message types for extension messaging
 */
export const MESSAGE_TYPES = {
  SHOW_OVERLAY: 'SHOW_OVERLAY',
  HIDE_OVERLAY: 'HIDE_OVERLAY',
  TASK_COMPLETED: 'TASK_COMPLETED',
  TASK_SKIPPED: 'TASK_SKIPPED',
  SETTINGS_UPDATED: 'SETTINGS_UPDATED',
  FETCH_TASK: 'FETCH_TASK',
  CONTENT_SCRIPT_READY: 'CONTENT_SCRIPT_READY',
} as const

export type MessageType = typeof MESSAGE_TYPES[keyof typeof MESSAGE_TYPES]

/**
 * Time period options for statistics
 */
export const TIME_PERIODS = ['today', 'week', 'month', 'all'] as const
export type TimePeriod = typeof TIME_PERIODS[number]

/**
 * Maximum values for settings
 */
export const LIMITS = {
  MAX_TRIGGER_INTERVAL: 120, // minutes
  MIN_TRIGGER_INTERVAL: 1,
  MAX_PAGE_COUNT: 50,
  MIN_PAGE_COUNT: 1,
  MAX_WHITELIST_ENTRIES: 100,
  MAX_ATTEMPTS_PER_TASK: 5,
} as const

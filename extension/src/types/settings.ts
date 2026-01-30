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
  descriptionLanguage: 'en' | 'vi' | 'both'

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
 * Partial settings for updates
 */
export type PartialSettings = Partial<ExtensionSettings>

/**
 * Settings validation result
 */
export interface SettingsValidationResult {
  valid: boolean
  errors: string[]
}

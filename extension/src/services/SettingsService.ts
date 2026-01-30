import browser from 'webextension-polyfill'
import type { ExtensionSettings, PartialSettings, SettingsValidationResult } from '../types/settings'
import { DEFAULT_SETTINGS, STORAGE_KEYS, LIMITS } from '../constants/defaults'

export class SettingsService {
  private static clampNumber(value: any, min: number, max: number, fallback: number): number {
    const n = typeof value === 'number' ? value : Number(value)
    if (Number.isNaN(n)) return fallback
    return Math.min(max, Math.max(min, n))
  }

  private static coerceStringArray(value: any, fallback: string[]): string[] {
    if (Array.isArray(value)) {
      return value.filter((v) => typeof v === 'string' && v.trim().length > 0)
    }
    if (typeof value === 'string' && value.trim().length > 0) {
      return [value.trim()]
    }
    if (value && typeof value === 'object') {
      const vals = Object.values(value).filter((v) => typeof v === 'string' && v.trim().length > 0) as string[]
      if (vals.length > 0) return vals
      const keys = Object.keys(value).filter((k) => typeof k === 'string' && k.trim().length > 0)
      if (keys.length > 0) return keys
    }
    return fallback
  }

  private static sanitizeSettings(settings: ExtensionSettings): { settings: ExtensionSettings; changed: boolean } {
    let changed = false
    const sanitized: ExtensionSettings = { ...settings }

    const clampedTrigger = this.clampNumber(
      sanitized.triggerInterval,
      LIMITS.MIN_TRIGGER_INTERVAL,
      LIMITS.MAX_TRIGGER_INTERVAL,
      DEFAULT_SETTINGS.triggerInterval
    )
    if (clampedTrigger !== sanitized.triggerInterval) {
      changed = true
      sanitized.triggerInterval = clampedTrigger
    }

    const clampedPageCount = this.clampNumber(
      sanitized.triggerPageCount,
      LIMITS.MIN_PAGE_COUNT,
      LIMITS.MAX_PAGE_COUNT,
      DEFAULT_SETTINGS.triggerPageCount
    )
    if (clampedPageCount !== sanitized.triggerPageCount) {
      changed = true
      sanitized.triggerPageCount = clampedPageCount
    }

    const whitelist = this.coerceStringArray(sanitized.whitelist as any, DEFAULT_SETTINGS.whitelist)
    if (!Array.isArray(sanitized.whitelist) || whitelist.join('|') !== sanitized.whitelist.join('|')) {
      changed = true
      sanitized.whitelist = whitelist
    }

    const selectedTopics = this.coerceStringArray(sanitized.selectedTopics as any, DEFAULT_SETTINGS.selectedTopics)
    if (!Array.isArray(sanitized.selectedTopics) || selectedTopics.join('|') !== sanitized.selectedTopics.join('|')) {
      changed = true
      sanitized.selectedTopics = selectedTopics
    }

    // Ensure at least one topic selected (fallback to default)
    if (sanitized.selectedTopics.length === 0) {
      changed = true
      sanitized.selectedTopics = [...DEFAULT_SETTINGS.selectedTopics]
    }

    return { settings: sanitized, changed }
  }

  /**
   * Get all settings from storage
   */
  static async getSettings(): Promise<ExtensionSettings> {
    try {
      const result = await browser.storage.sync.get(STORAGE_KEYS.SETTINGS)
      const storedSettings = result[STORAGE_KEYS.SETTINGS] as ExtensionSettings | undefined

      if (!storedSettings) {
        // Return default settings if none are stored
        return DEFAULT_SETTINGS
      }

      // Merge stored settings with defaults to handle new settings
      const mergedSettings = { ...DEFAULT_SETTINGS, ...storedSettings }

      const { settings: sanitized, changed } = this.sanitizeSettings(mergedSettings)
      if (changed) {
        console.log('[SettingsService] Stored settings were invalid; auto-sanitized and saved.')
        await browser.storage.sync.set({ [STORAGE_KEYS.SETTINGS]: sanitized })
      }

      return sanitized
    } catch (error) {
      console.error('[SettingsService] Error getting settings:', error)
      return DEFAULT_SETTINGS
    }
  }

  /**
   * Save settings to storage
   */
  static async saveSettings(settings: ExtensionSettings): Promise<boolean> {
    try {
      const { settings: sanitized } = this.sanitizeSettings(settings)

      // Validate settings before saving
      const validation = this.validateSettings(sanitized)
      if (!validation.valid) {
        console.error('[SettingsService] Invalid settings:', validation.errors)
        return false
      }

      await browser.storage.sync.set({
        [STORAGE_KEYS.SETTINGS]: sanitized,
      })

      // Notify listeners about settings update
      this.notifySettingsChanged(sanitized)

      return true
    } catch (error) {
      console.error('[SettingsService] Error saving settings:', error)
      return false
    }
  }

  /**
   * Update specific settings (partial update)
   */
  static async updateSettings(partialSettings: PartialSettings): Promise<boolean> {
    try {
      const currentSettings = await this.getSettings()
      const updatedSettings = { ...currentSettings, ...partialSettings }

      return await this.saveSettings(updatedSettings)
    } catch (error) {
      console.error('[SettingsService] Error updating settings:', error)
      return false
    }
  }

  /**
   * Reset settings to defaults
   */
  static async resetSettings(): Promise<boolean> {
    try {
      await browser.storage.sync.set({
        [STORAGE_KEYS.SETTINGS]: DEFAULT_SETTINGS,
      })

      this.notifySettingsChanged(DEFAULT_SETTINGS)

      return true
    } catch (error) {
      console.error('[SettingsService] Error resetting settings:', error)
      return false
    }
  }

  /**
   * Get a specific setting value
   */
  static async getSetting<K extends keyof ExtensionSettings>(
    key: K
  ): Promise<ExtensionSettings[K]> {
    const settings = await this.getSettings()
    return settings[key]
  }

  /**
   * Set a specific setting value
   */
  static async setSetting<K extends keyof ExtensionSettings>(
    key: K,
    value: ExtensionSettings[K]
  ): Promise<boolean> {
    return await this.updateSettings({ [key]: value } as PartialSettings)
  }

  /**
   * Validate settings
   */
  static validateSettings(settings: ExtensionSettings): SettingsValidationResult {
    const errors: string[] = []

    // Validate trigger interval
    if (
      settings.triggerInterval < LIMITS.MIN_TRIGGER_INTERVAL ||
      settings.triggerInterval > LIMITS.MAX_TRIGGER_INTERVAL
    ) {
      errors.push(
        `Trigger interval must be between ${LIMITS.MIN_TRIGGER_INTERVAL} and ${LIMITS.MAX_TRIGGER_INTERVAL} minutes`
      )
    }

    // Validate page count
    if (
      settings.triggerPageCount < LIMITS.MIN_PAGE_COUNT ||
      settings.triggerPageCount > LIMITS.MAX_PAGE_COUNT
    ) {
      errors.push(
        `Page count must be between ${LIMITS.MIN_PAGE_COUNT} and ${LIMITS.MAX_PAGE_COUNT}`
      )
    }

    // Validate whitelist size
    if (settings.whitelist.length > LIMITS.MAX_WHITELIST_ENTRIES) {
      errors.push(`Whitelist can contain maximum ${LIMITS.MAX_WHITELIST_ENTRIES} entries`)
    }

    // Validate active hours format
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/
    if (!timeRegex.test(settings.activeHoursStart)) {
      errors.push('Active hours start time must be in 24h format (HH:MM)')
    }
    if (!timeRegex.test(settings.activeHoursEnd)) {
      errors.push('Active hours end time must be in 24h format (HH:MM)')
    }

    // Validate selected topics
    if (settings.selectedTopics.length === 0) {
      errors.push('At least one topic must be selected')
    }

    // Validate description language
    const validDescriptionLanguages = ['en', 'vi', 'both']
    if (!validDescriptionLanguages.includes(settings.descriptionLanguage)) {
      errors.push(`Description language must be one of: ${validDescriptionLanguages.join(', ')}`)
    }

    return {
      valid: errors.length === 0,
      errors,
    }
  }

  /**
   * Check if extension is currently enabled
   */
  static async isEnabled(): Promise<boolean> {
    return await this.getSetting('enabled')
  }

  /**
   * Check if current time is within active hours
   */
  static async isWithinActiveHours(): Promise<boolean> {
    const settings = await this.getSettings()

    if (!settings.activeHoursEnabled) {
      return true
    }

    const now = new Date()
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

    return (
      currentTime >= settings.activeHoursStart &&
      currentTime <= settings.activeHoursEnd
    )
  }

  /**
   * Check if URL is whitelisted
   */
  static async isUrlWhitelisted(url: string): Promise<boolean> {
    const settings = await this.getSettings()

    // If blacklist mode is enabled, check whitelist
    if (settings.blacklistMode) {
      return settings.whitelist.some((pattern) => this.matchUrlPattern(url, pattern))
    }

    // Otherwise, check if URL is in whitelist (to exclude)
    return settings.whitelist.some((pattern) => this.matchUrlPattern(url, pattern))
  }

  /**
   * Match URL against pattern
   */
  private static matchUrlPattern(url: string, pattern: string): boolean {
    try {
      // Convert wildcard pattern to regex
      const regexPattern = pattern
        .replace(/\./g, '\\.')
        .replace(/\*/g, '.*')
        .replace(/\?/g, '.')

      const regex = new RegExp(`^${regexPattern}$`)
      return regex.test(url)
    } catch (error) {
      console.error('[SettingsService] Error matching URL pattern:', error)
      return false
    }
  }

  /**
   * Listen for settings changes
   */
  static onSettingsChanged(
    callback: (settings: ExtensionSettings) => void
  ): void {
    browser.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'sync') {
        const settingsChange = changes[STORAGE_KEYS.SETTINGS]
        if (settingsChange && settingsChange.newValue) {
          const newSettings = settingsChange.newValue as ExtensionSettings
          callback(newSettings)
        }
      }
    })
  }

  /**
   * Notify about settings changes via message passing
   */
  private static notifySettingsChanged(settings: ExtensionSettings): void {
    // Notify all tabs about settings change
    browser.tabs.query({}).then((tabs) => {
      tabs.forEach((tab) => {
        const tabId = tab.id
        if (tabId !== undefined) {
          browser.tabs.sendMessage(tabId, {
            type: 'SETTINGS_UPDATED',
            payload: settings,
          }).catch(() => {
            // Ignore errors for tabs without content script
          })
        }
      })
    }).catch((error) => {
      console.error('[SettingsService] Error querying tabs:', error)
    })
  }

  /**
   * Export settings as JSON
   */
  static async exportSettings(): Promise<string> {
    const settings = await this.getSettings()
    return JSON.stringify(settings, null, 2)
  }

  /**
   * Import settings from JSON
   */
  static async importSettings(json: string): Promise<boolean> {
    try {
      const settings = JSON.parse(json) as ExtensionSettings
      return await this.saveSettings(settings)
    } catch (error) {
      console.error('[SettingsService] Error importing settings:', error)
      return false
    }
  }
}

export default SettingsService

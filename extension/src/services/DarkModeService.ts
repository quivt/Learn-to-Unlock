import { SettingsService } from './SettingsService'
import type { ExtensionSettings } from '../types/settings'

/**
 * Detect system preference
 */
function getSystemPreference(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

/**
 * Apply dark mode class to root element
 */
function applyDarkModeClass(isDark: boolean, rootElement?: HTMLElement | Document) {
  // Service worker / non-DOM environments must not use document APIs
  if (typeof document === 'undefined' && !rootElement) return

  const resolvedRoot: HTMLElement | Document = rootElement ?? document
  const html = resolvedRoot instanceof Document ? resolvedRoot.documentElement : resolvedRoot
  if (isDark) {
    html.classList.add('dark')
  } else {
    html.classList.remove('dark')
  }
}

/**
 * Get effective dark mode state (considering system preference)
 */
async function getEffectiveDarkMode(): Promise<boolean> {
  const settings = await SettingsService.getSettings()
  if (settings.darkMode === 'system') {
    return getSystemPreference()
  }
  return settings.darkMode === true
}

/**
 * Dark Mode Service
 */
export class DarkModeService {
  private static systemPreferenceListener: ((e: MediaQueryListEvent) => void) | null = null

  /**
   * Initialize dark mode based on settings
   */
  static async initialize() {
    const isDark = await getEffectiveDarkMode()
    applyDarkModeClass(isDark)

    // Listen for system preference changes
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      
      // Remove old listener if exists
      if (this.systemPreferenceListener) {
        mediaQuery.removeEventListener('change', this.systemPreferenceListener)
      }

      // Add new listener
      this.systemPreferenceListener = async (e: MediaQueryListEvent) => {
        const settings = await SettingsService.getSettings()
        if (settings.darkMode === 'system') {
          applyDarkModeClass(e.matches)
        }
      }

      mediaQuery.addEventListener('change', this.systemPreferenceListener)
    }

    // Listen for settings changes
    SettingsService.onSettingsChanged(async (settings: ExtensionSettings) => {
      if (settings.darkMode !== undefined) {
        const isDark = await getEffectiveDarkMode()
        applyDarkModeClass(isDark)
      }
    })
  }

  /**
   * Set dark mode preference
   */
  static async setDarkMode(preference: boolean | 'system') {
    await SettingsService.updateSettings({ darkMode: preference })
    const isDark = await getEffectiveDarkMode()
    applyDarkModeClass(isDark)
  }

  /**
   * Get current dark mode preference
   */
  static async getDarkModePreference(): Promise<boolean | 'system'> {
    const settings = await SettingsService.getSettings()
    return settings.darkMode
  }

  /**
   * Get current effective dark mode state
   */
  static async isDarkMode(): Promise<boolean> {
    return await getEffectiveDarkMode()
  }

  /**
   * Apply dark mode to shadow DOM root
   */
  static applyToShadowRoot(shadowRoot: ShadowRoot, isDark: boolean) {
    const host = shadowRoot.host
    if (host && host instanceof HTMLElement) {
      applyDarkModeClass(isDark, host)
    }
  }

  /**
   * Cleanup listeners
   */
  static cleanup() {
    if (this.systemPreferenceListener && typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      mediaQuery.removeEventListener('change', this.systemPreferenceListener)
      this.systemPreferenceListener = null
    }
  }
}

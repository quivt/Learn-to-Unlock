import { SettingsService } from '../../services/SettingsService'

export class WhitelistService {
  /**
   * Implement URL pattern matching function (supports wildcards and regex)
   * Matches URL against a pattern, supporting wildcards (*, ?) and basic regex
   */
  static matchUrlPattern(url: string, pattern: string): boolean {
    try {
      // Extract hostname from URL
      let hostname: string
      try {
        const urlObj = new URL(url)
        hostname = urlObj.hostname
      } catch {
        // If URL parsing fails, try to match against the full URL string
        hostname = url
      }

      // Convert wildcard pattern to regex
      // Escape special regex characters except * and ?
      const regexPattern = pattern
        .replace(/[.+^${}()|[\]\\]/g, '\\$&') // Escape special chars
        .replace(/\*/g, '.*') // * matches any sequence
        .replace(/\?/g, '.') // ? matches any single character

      const regex = new RegExp(`^${regexPattern}$`, 'i') // Case-insensitive
      return regex.test(hostname)
    } catch (error) {
      console.error('[WhitelistService] Error matching URL pattern:', error, {
        url,
        pattern,
      })
      return false
    }
  }

  /**
   * Check current tab URL against whitelist before triggering overlay
   * Returns true if URL is whitelisted (should skip trigger)
   */
  static async isUrlWhitelisted(url: string): Promise<boolean> {
    try {
      const settings = await SettingsService.getSettings()

      // Ensure whitelist is an array
      let whitelist: string[] = []
      if (Array.isArray(settings.whitelist)) {
        whitelist = settings.whitelist
      } else if (settings.whitelist && typeof settings.whitelist === 'object') {
        // If it's an object, try to convert to array
        console.warn('[WhitelistService] Whitelist is not an array, attempting conversion:', settings.whitelist)
        whitelist = Object.values(settings.whitelist).filter((item): item is string => typeof item === 'string')
      }

      // If whitelist is empty, no URL is whitelisted
      if (!whitelist || whitelist.length === 0) {
        return false
      }

      // Check if URL matches any whitelist pattern
      for (const pattern of whitelist) {
        if (typeof pattern === 'string' && this.matchUrlPattern(url, pattern)) {
          console.log('[WhitelistService] URL matches whitelist pattern:', {
            url,
            pattern,
          })
          return true
        }
      }

      return false
    } catch (error) {
      console.error('[WhitelistService] Error checking whitelist:', error, {
        url,
        errorType: error instanceof Error ? error.constructor.name : typeof error,
        errorMessage: error instanceof Error ? error.message : String(error),
      })
      // On error, don't whitelist (allow trigger)
      return false
    }
  }

  /**
   * Check if URL should be excluded from triggers
   * Handles both whitelist and blacklist modes
   */
  static async shouldSkipTrigger(url: string): Promise<boolean> {
    try {
      const settings = await SettingsService.getSettings()

      // If blacklist mode is enabled, only show on whitelisted sites
      if (settings.blacklistMode) {
        const isWhitelisted = await this.isUrlWhitelisted(url)
        // In blacklist mode, skip if NOT whitelisted
        return !isWhitelisted
      }

      // In normal mode, skip if whitelisted
      return await this.isUrlWhitelisted(url)
    } catch (error) {
      console.error('[WhitelistService] Error checking if should skip trigger:', error)
      return false
    }
  }

  /**
   * Extract domain from URL for whitelist suggestions
   */
  static extractDomain(url: string): string | null {
    try {
      const urlObj = new URL(url)
      return urlObj.hostname
    } catch {
      return null
    }
  }

  /**
   * Generate wildcard pattern from domain
   * e.g., "example.com" -> "*.example.com"
   */
  static generateWildcardPattern(domain: string): string {
    // Remove protocol if present
    const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/$/, '')
    
    // If already starts with *, return as is
    if (cleanDomain.startsWith('*.')) {
      return cleanDomain
    }

    // Add wildcard prefix
    return `*.${cleanDomain}`
  }
}

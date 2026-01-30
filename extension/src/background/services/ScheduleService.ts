import { SettingsService } from '../../services/SettingsService'

export class ScheduleService {
  /**
   * Implement isWithinActiveHours() method
   * Checks if current time is within configured active hours
   * Handles edge cases like midnight crossover
   */
  static async isWithinActiveHours(): Promise<boolean> {
    try {
      const settings = await SettingsService.getSettings()

      // If active hours are disabled, always return true (no restriction)
      if (!settings.activeHoursEnabled) {
        return true
      }

      const now = new Date()
      const currentMinutes = now.getHours() * 60 + now.getMinutes()

      const startMinutes = this.timeToMinutes(settings.activeHoursStart || '09:00')
      const endMinutes = this.timeToMinutes(settings.activeHoursEnd || '17:00')

      // Handle edge cases (midnight crossover, invalid time ranges)
      if (endMinutes < startMinutes) {
        // End time is on next day (e.g., 22:00 to 06:00)
        // Active if current time is >= start OR < end
        return currentMinutes >= startMinutes || currentMinutes < endMinutes
      } else if (startMinutes === endMinutes) {
        // Invalid time range (same start and end) - treat as always active
        console.warn('[ScheduleService] Start and end times are the same, treating as always active')
        return true
      } else {
        // Normal case: end time is same day (e.g., 09:00 to 17:00)
        return currentMinutes >= startMinutes && currentMinutes < endMinutes
      }
    } catch (error) {
      console.error('[ScheduleService] Error checking active hours:', error)
      // On error, allow trigger (fail open)
      return true
    }
  }

  /**
   * Convert time string (HH:MM) to minutes since midnight
   */
  private static timeToMinutes(time: string): number {
    if (!time || !time.includes(':')) {
      console.warn('[ScheduleService] Invalid time format:', time)
      return 0
    }

    try {
      const parts = time.split(':')
      if (parts.length !== 2) {
        console.warn('[ScheduleService] Invalid time format:', time)
        return 0
      }
      
      const hours = Number(parts[0])
      const minutes = Number(parts[1])
      
      // Validate time range
      if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
        console.warn('[ScheduleService] Invalid time values:', { hours, minutes })
        return 0
      }

      return hours * 60 + minutes
    } catch (error) {
      console.error('[ScheduleService] Error parsing time:', error, { time })
      return 0
    }
  }

  /**
   * Get time until next active period starts
   * Returns minutes until next active period, or 0 if currently active
   */
  static async getMinutesUntilActive(): Promise<number> {
    try {
      const settings = await SettingsService.getSettings()

      if (!settings.activeHoursEnabled) {
        return 0 // Always active
      }

      const now = new Date()
      const currentMinutes = now.getHours() * 60 + now.getMinutes()
      const startMinutes = this.timeToMinutes(settings.activeHoursStart || '09:00')
      const endMinutes = this.timeToMinutes(settings.activeHoursEnd || '17:00')

      if (endMinutes < startMinutes) {
        // End time is next day
        if (currentMinutes >= startMinutes) {
          // Currently in active period
          return 0
        } else if (currentMinutes < endMinutes) {
          // Currently in active period (overnight)
          return 0
        } else {
          // Before start time today
          return startMinutes - currentMinutes
        }
      } else {
        // Normal case
        if (currentMinutes >= startMinutes && currentMinutes < endMinutes) {
          // Currently active
          return 0
        } else if (currentMinutes < startMinutes) {
          // Before start time today
          return startMinutes - currentMinutes
        } else {
          // After end time, next active period is tomorrow
          const minutesUntilMidnight = 24 * 60 - currentMinutes
          return minutesUntilMidnight + startMinutes
        }
      }
    } catch (error) {
      console.error('[ScheduleService] Error calculating minutes until active:', error)
      return 0
    }
  }

  /**
   * Format time remaining until active period
   */
  static async getTimeUntilActiveFormatted(): Promise<string> {
    const minutes = await this.getMinutesUntilActive()
    
    if (minutes === 0) {
      return 'Currently active'
    }

    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60

    if (hours > 0) {
      return `${hours}h ${mins}m`
    } else {
      return `${mins}m`
    }
  }
}

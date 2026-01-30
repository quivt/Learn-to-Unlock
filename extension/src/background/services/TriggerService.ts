import browser from 'webextension-polyfill'
import { SettingsService } from '../../services/SettingsService'
import { ApiService } from './ApiService'
import { WhitelistService } from './WhitelistService'
import { ScheduleService } from './ScheduleService'
import { OfflineService } from '../../services/OfflineService'
import { NotificationService } from '../../services/NotificationService'
import { MESSAGE_TYPES } from '../../constants/defaults'
import type { VocabularyTask } from '../../types'

export class TriggerService {
  private static readonly ALARM_NAME = 'vocabularyTrigger'
  private static readonly MIN_INTERVAL_MINUTES = 1
  private static readonly MAX_INTERVAL_MINUTES = 120

  // Track pages visited counter in service worker state
  private static pageCount: number = 0

  /**
   * Initialize trigger system
   * Create alarm on extension install
   */
  static async initialize(): Promise<void> {
    try {
      // Get current settings
      const settings = await SettingsService.getSettings()

      // Set up alarm with configured interval
      await this.setupAlarm(settings.triggerInterval)

      console.log('[TriggerService] Initialized with interval:', settings.triggerInterval, 'minutes')
    } catch (error) {
      console.error('[TriggerService] Failed to initialize:', error)
    }
  }

  /**
   * Set up periodic alarm
   * Implement time-based trigger with chrome.alarms API
   */
  static async setupAlarm(intervalMinutes: number): Promise<void> {
    try {
      // Validate interval
      const validInterval = Math.max(
        this.MIN_INTERVAL_MINUTES,
        Math.min(intervalMinutes, this.MAX_INTERVAL_MINUTES)
      )

      // Clear existing alarm
      await browser.alarms.clear(this.ALARM_NAME)

      // Create new alarm
      await browser.alarms.create(this.ALARM_NAME, {
        periodInMinutes: validInterval,
        delayInMinutes: validInterval, // First trigger after the interval
      })

      console.log('[TriggerService] Alarm created with', validInterval, 'minute interval')
    } catch (error) {
      console.error('[TriggerService] Failed to setup alarm:', error)
      throw error
    }
  }

  /**
   * Update alarm interval when settings change
   */
  static async updateInterval(newInterval: number): Promise<void> {
    await this.setupAlarm(newInterval)
  }

  /**
   * Handle alarm trigger (time-based)
   * Implement chrome.alarms.onAlarm listener to fetch task
   */
  static async handleAlarmTrigger(alarmName: string): Promise<void> {
    if (alarmName !== this.ALARM_NAME) {
      return
    }

    console.log('[TriggerService] Time-based alarm triggered, checking conditions...')

    try {
      // Check if we should trigger now (time-based)
      const shouldTrigger = await this.shouldTriggerNow('time')

      if (!shouldTrigger) {
        console.log('[TriggerService] Time trigger conditions not met')
        return
      }

      // Fetch and show task with time trigger type
      await this.fetchAndShowTask('time')
    } catch (error) {
      console.error('[TriggerService] Error handling alarm:', error)
    }
  }

  /**
   * Handle page count trigger
   */
  static async handlePageCountTrigger(): Promise<void> {
    console.log('[TriggerService] Page count trigger, checking conditions...')

    try {
      // Check if we should trigger now (page count)
      const shouldTrigger = await this.shouldTriggerNow('pageCount')

      if (!shouldTrigger) {
        console.log('[TriggerService] Page count trigger conditions not met')
        return
      }

      // Fetch and show task with pageCount trigger type
      await this.fetchAndShowTask('pageCount')
    } catch (error) {
      console.error('[TriggerService] Error handling page count trigger:', error)
    }
  }

  /**
   * Increment page count
   */
  static incrementPageCount(): void {
    this.pageCount++
    console.log('[TriggerService] Page count incremented to:', this.pageCount)
  }

  /**
   * Reset page counter after overlay is shown
   */
  static resetPageCount(): void {
    this.pageCount = 0
    console.log('[TriggerService] Page count reset')
  }

  /**
   * Get current page count
   */
  static getPageCount(): number {
    return this.pageCount
  }

  /**
   * Check if page count threshold is reached
   */
  private static async checkPageCountTrigger(): Promise<boolean> {
    const settings = await SettingsService.getSettings()

    // Only check if mode is 'pageCount' or 'both'
    if (settings.triggerMode !== 'pageCount' && settings.triggerMode !== 'both') {
      return false
    }

    if (this.pageCount >= settings.triggerPageCount) {
      console.log(
        '[TriggerService] Page count threshold reached:',
        this.pageCount,
        '>=',
        settings.triggerPageCount
      )
      return true
    }

    return false
  }

  /**
   * Check if we should trigger a task now
   * Support "both" mode to trigger on whichever condition is met first
   * Integrate WhitelistService and ScheduleService into TriggerService
   * Add logging for whitelist and schedule checks
   */
  private static async shouldTriggerNow(triggerType: 'time' | 'pageCount' = 'time'): Promise<boolean> {
    // Check if extension is enabled
    const enabled = await SettingsService.isEnabled()
    if (!enabled) {
      console.log('[TriggerService] Extension is disabled')
      return false
    }

    // Check if within active hours using ScheduleService
    const withinActiveHours = await ScheduleService.isWithinActiveHours()
    if (!withinActiveHours) {
      const timeUntilActive = await ScheduleService.getTimeUntilActiveFormatted()
      console.log('[TriggerService] Outside active hours. Time until active:', timeUntilActive)
      return false
    }
    console.log('[TriggerService] Within active hours')

    // Check if there's an active tab
    const activeTab = await this.getActiveTab()
    if (!activeTab) {
      console.log('[TriggerService] No active tab')
      return false
    }

    // Check if URL is whitelisted using WhitelistService
    if (activeTab.url) {
      // Don't trigger on chrome:// or extension:// pages
      if (
        activeTab.url.startsWith('chrome://') ||
        activeTab.url.startsWith('chrome-extension://') ||
        activeTab.url.startsWith('about:')
      ) {
        console.log('[TriggerService] System page, skipping:', activeTab.url)
        return false
      }

      // Check whitelist using WhitelistService
      const shouldSkip = await WhitelistService.shouldSkipTrigger(activeTab.url)
      if (shouldSkip) {
        const settings = await SettingsService.getSettings()
        if (settings.blacklistMode) {
          console.log('[TriggerService] URL not whitelisted (blacklist mode):', activeTab.url)
        } else {
          console.log('[TriggerService] URL is whitelisted (excluded):', activeTab.url)
        }
        return false
      }
      console.log('[TriggerService] URL is not whitelisted, proceeding:', activeTab.url)
    }

    // Check trigger mode and type
    const settings = await SettingsService.getSettings()

    if (triggerType === 'time') {
      // Time-based trigger: check if mode supports time
      if (settings.triggerMode === 'pageCount') {
        return false // Time trigger but mode is pageCount only
      }
      return true // Mode is 'time' or 'both'
    } else if (triggerType === 'pageCount') {
      // Page count trigger: check if threshold is reached
      return await this.checkPageCountTrigger()
    }

    return false
  }

  /**
   * Get the currently active tab
   */
  private static async getActiveTab(): Promise<browser.Tabs.Tab | null> {
    try {
      const tabs = await browser.tabs.query({ active: true, currentWindow: true })
      return tabs[0] || null
    } catch (error) {
      console.error('[TriggerService] Error getting active tab:', error)
      return null
    }
  }

  /**
   * Fetch task from API and show overlay
   * Fetch task from API
   * Send SHOW_OVERLAY message to content script
   * Track trigger type and reset page counter
   * Check settings.enabled before any trigger
   */
  private static async fetchAndShowTask(triggerType: 'time' | 'pageCount' = 'time'): Promise<void> {
    try {
      // Check if extension is enabled before fetching task
      const enabled = await SettingsService.isEnabled()
      if (!enabled) {
        console.log('[TriggerService] Extension is disabled, skipping task fetch')
        return
      }

      // Get settings for task generation
      const settings = await SettingsService.getSettings()

      // Generate task parameters
      const taskParams: {
        topics: string[]
        difficulty?: string
        taskType?: 'text-input' | 'image-recognition'
        excludeWords?: number[]
      } = {
        topics: settings.selectedTopics,
        difficulty: undefined, // Let backend choose
        taskType: settings.imageTasks ? undefined : 'text-input', // undefined = random
        excludeWords: [], // TODO: Get recently learned words from history
      }

      console.log('[TriggerService] Generating task with params:', taskParams)

      // Check if offline before generating task
      if (!OfflineService.isCurrentlyOnline()) {
        console.warn('[TriggerService] Device is offline, skipping task generation')
        // Show user-friendly error message
        await NotificationService.showBrowserNotification(
          'Learn to Unlock',
          'You are offline. Vocabulary tasks will resume when connection is restored.',
          'warning'
        )
        return
      }

      // Generate task
      const task = await ApiService.generateTask(taskParams)

      if (!task) {
        console.error('[TriggerService] Failed to generate task')
        // Show user-friendly error message
        await NotificationService.showBrowserNotification(
          'Learn to Unlock',
          'Unable to generate vocabulary task. Please try again later.',
          'error'
        )
        return
      }

      console.log('[TriggerService] Task generated:', task.word)

      // Reset page counter if this was a page count trigger
      if (triggerType === 'pageCount') {
        this.resetPageCount()
      }

      // Send to active tab with trigger type
      await this.showTaskInActiveTab(task, triggerType)
    } catch (error) {
      console.error('[TriggerService] Error fetching and showing task:', error)
    }
  }

  /**
   * Send SHOW_OVERLAY message to active tab
   * Send message to content script
   */
  private static async showTaskInActiveTab(
    task: VocabularyTask,
    triggerType: 'time' | 'pageCount' = 'time'
  ): Promise<void> {
    try {
      const activeTab = await this.getActiveTab()

      if (!activeTab || !activeTab.id) {
        console.error('[TriggerService] No active tab to show task')
        return
      }

      console.log('[TriggerService] Sending task to tab:', activeTab.id, 'trigger type:', triggerType)

      // Send message to content script
      await browser.tabs.sendMessage(activeTab.id, {
        type: MESSAGE_TYPES.SHOW_OVERLAY,
        payload: {
          task,
          sessionId: this.generateSessionId(),
          startTime: Date.now(),
          triggerType, // Include trigger type for history tracking
        },
      })

      console.log('[TriggerService] Task sent to content script')
    } catch (error) {
      console.error('[TriggerService] Error showing task in tab:', error)

      // If content script not loaded, inject it
      if (error instanceof Error && error.message.includes('Could not establish connection')) {
        console.log('[TriggerService] Content script not loaded, attempting to inject...')
        // TODO: Implement content script injection in Phase 3.5
      }
    }
  }

  /**
   * Generate a unique session ID
   */
  private static generateSessionId(): string {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Manually trigger a task (for testing or user-initiated)
   */
  static async manualTrigger(): Promise<void> {
    console.log('[TriggerService] Manual trigger requested')

    // Check basic conditions
    const enabled = await SettingsService.isEnabled()
    if (!enabled) {
      console.log('[TriggerService] Extension is disabled')
      return
    }

    // Fetch and show task
    await this.fetchAndShowTask()
  }

  /**
   * Pause triggering temporarily
   */
  static async pause(durationMinutes: number = 60): Promise<void> {
    try {
      // Clear current alarm
      await browser.alarms.clear(this.ALARM_NAME)

      // Create a one-time alarm to resume
      await browser.alarms.create(`${this.ALARM_NAME}-resume`, {
        delayInMinutes: durationMinutes,
      })

      console.log('[TriggerService] Paused for', durationMinutes, 'minutes')
    } catch (error) {
      console.error('[TriggerService] Error pausing:', error)
    }
  }

  /**
   * Resume triggering after pause
   */
  static async resume(): Promise<void> {
    try {
      // Clear pause alarm
      await browser.alarms.clear(`${this.ALARM_NAME}-resume`)

      // Reinitialize normal alarm
      await this.initialize()

      console.log('[TriggerService] Resumed')
    } catch (error) {
      console.error('[TriggerService] Error resuming:', error)
    }
  }

  /**
   * Get current alarm info
   */
  static async getAlarmInfo(): Promise<{
    isActive: boolean
    nextTrigger: number | null
    intervalMinutes: number | null
  }> {
    try {
      const alarm = await browser.alarms.get(this.ALARM_NAME)

      if (!alarm) {
        return {
          isActive: false,
          nextTrigger: null,
          intervalMinutes: null,
        }
      }

      return {
        isActive: true,
        nextTrigger: alarm.scheduledTime || null,
        intervalMinutes: alarm.periodInMinutes || null,
      }
    } catch (error) {
      console.error('[TriggerService] Error getting alarm info:', error)
      return {
        isActive: false,
        nextTrigger: null,
        intervalMinutes: null,
      }
    }
  }

  /**
   * Clear all alarms
   */
  static async clearAll(): Promise<void> {
    try {
      await browser.alarms.clearAll()
      console.log('[TriggerService] All alarms cleared')
    } catch (error) {
      console.error('[TriggerService] Error clearing alarms:', error)
    }
  }
}

export default TriggerService

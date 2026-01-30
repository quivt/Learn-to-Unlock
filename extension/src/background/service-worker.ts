import browser from 'webextension-polyfill'
import { SettingsService } from '../services/SettingsService'
import { HistoryService } from '../services/HistoryService'
import { TriggerService } from './services/TriggerService'
import { ApiService } from './services/ApiService'
import { ScheduleService } from './services/ScheduleService'
import { initDatabase } from '../db'
import { MESSAGE_TYPES } from '../constants/defaults'
import type { ExtensionMessage, VocabularyTask } from '../types'
import type { ExtensionSettings } from '../types/settings'

// Note: Chrome extension service workers don't support Cache API
// Caching is implemented at the ApiService level using chrome.storage.local

// Initialize offline detection (only in service worker context)
// Note: OfflineService handles both service worker and window contexts
// Use a static import here to avoid Vite's preload helper (which uses document/window
// and will crash in service worker context).
import { OfflineService } from '../services/OfflineService'

try {
  OfflineService.initialize()
} catch (error) {
  console.error('[Service Worker] Failed to initialize offline service:', error)
}

// Initialize database on startup
initDatabase().catch((error) => {
  console.error('[Service Worker] Failed to initialize database:', error)
})

// Initialize trigger service
TriggerService.initialize().catch((error) => {
  console.error('[Service Worker] Failed to initialize trigger service:', error)
})

// Initialize icon badge based on enabled state
async function initializeIconBadge(): Promise<void> {
  try {
    const enabled = await SettingsService.isEnabled()
    if (enabled) {
      await browser.action.setBadgeText({ text: '' })
      await browser.action.setBadgeBackgroundColor({ color: '#3b82f6' })
    } else {
      await browser.action.setBadgeText({ text: 'OFF' })
      await browser.action.setBadgeBackgroundColor({ color: '#ef4444' })
    }
  } catch (error) {
    console.error('[Service Worker] Error initializing icon badge:', error)
  }
}

// Initialize icon badge on startup
initializeIconBadge()

// Listen for settings changes to update badge
SettingsService.onSettingsChanged(async (settings) => {
  if (settings.enabled !== undefined) {
    await initializeIconBadge()
  }
})

/**
 * Initialize extension on install
 * Implement chrome.runtime.onInstalled listener
 */
browser.runtime.onInstalled.addListener(async (details) => {
  console.log('[Service Worker] Extension installed:', details.reason)

  if (details.reason === 'install') {
    // Initialize default settings on first install
    const success = await SettingsService.resetSettings()
    if (success) {
      console.log('[Service Worker] Default settings initialized')
      
      // Initialize trigger service with default interval
      await TriggerService.initialize()
      console.log('[Service Worker] Trigger service initialized')
      
      // Open onboarding page
      await browser.tabs.create({
        url: browser.runtime.getURL('src/pages/onboarding/index.html'),
      })
    } else {
      console.error('[Service Worker] Failed to initialize settings')
    }
  } else if (details.reason === 'update') {
    console.log('[Service Worker] Extension updated')
    // Reinitialize trigger service after update
    await TriggerService.initialize()
  }
})

/**
 * Handle messages from content scripts and pages
 * Implement message passing handler
 */
browser.runtime.onMessage.addListener(
  async (message: any, sender: browser.Runtime.MessageSender): Promise<any> => {
    const typedMessage = message as ExtensionMessage
    console.log('[Service Worker] Message received:', typedMessage.type, 'from:', sender.tab?.id)

    try {
      switch (typedMessage.type) {
        case MESSAGE_TYPES.FETCH_TASK:
          return await handleFetchTask(typedMessage.payload)

        case MESSAGE_TYPES.TASK_COMPLETED:
          return await handleTaskCompleted(typedMessage.payload)

        case MESSAGE_TYPES.TASK_SKIPPED:
          return await handleTaskSkipped(typedMessage.payload)

        case MESSAGE_TYPES.SETTINGS_UPDATED:
          return await handleSettingsUpdated(typedMessage.payload)

        case MESSAGE_TYPES.CONTENT_SCRIPT_READY:
          return await handleContentScriptReady(sender)

        default:
          console.warn('[Service Worker] Unknown message type:', typedMessage.type)
          return { error: 'Unknown message type' }
      }
    } catch (error) {
      console.error('[Service Worker] Error handling message:', error)
      return { error: String(error) }
    }
  }
)

/**
 * Handle fetch task request
 * Use ApiService with selectedTopics from settings
 * Handle empty topics error gracefully
 */
async function handleFetchTask(_payload: any): Promise<{ task?: VocabularyTask; error?: string }> {
  try {
    // Check if extension is enabled
    const enabled = await SettingsService.isEnabled()
    if (!enabled) {
      console.log('[Service Worker] Extension is disabled, skipping task fetch')
      return { error: 'Extension is disabled' }
    }

    // Check if within active hours using ScheduleService
    const withinActiveHours = await ScheduleService.isWithinActiveHours()
    if (!withinActiveHours) {
      const timeUntilActive = await ScheduleService.getTimeUntilActiveFormatted()
      console.log('[Service Worker] Outside active hours, skipping task fetch. Time until active:', timeUntilActive)
      return { error: 'Outside active hours' }
    }

    // Get selected topics from settings
    const settings = await SettingsService.getSettings()
    const selectedTopics = settings.selectedTopics || []

    // Handle empty topics error gracefully
    if (selectedTopics.length === 0) {
      // Show notification to user
      try {
        await browser.notifications.create({
          type: 'basic',
          iconUrl: browser.runtime.getURL('icons/icon-48.png'),
          title: 'No Topics Selected',
          message: 'Please select at least one topic in settings to generate vocabulary tasks.',
        })
      } catch (notifError) {
        console.warn('[Service Worker] Failed to show notification:', notifError)
      }
      
      return { 
        error: 'No topics selected. Please select at least one topic in settings.' 
      }
    }

    // Determine task type based on preference
    let taskType: 'text-input' | 'image-recognition' | undefined = undefined
    
    if (settings.taskTypePreference === 'all-text') {
      taskType = 'text-input'
    } else if (settings.taskTypePreference === 'all-image') {
      taskType = 'image-recognition'
    } else {
      // 'mixed' - let backend decide (50/50 random)
      taskType = undefined
    }

    // Generate task using ApiService with selected topics
    const task = await ApiService.generateTask({
      topics: selectedTopics,
      taskType: taskType,
    })

    if (!task) {
      // Handle case where no vocabulary found for selected topics
      try {
        await browser.notifications.create({
          type: 'basic',
          iconUrl: browser.runtime.getURL('icons/icon-48.png'),
          title: 'No Vocabulary Available',
          message: 'No vocabulary words found for your selected topics. Please select different topics or add more vocabulary.',
        })
      } catch (notifError) {
        console.warn('[Service Worker] Failed to show notification:', notifError)
      }
      
      return { 
        error: 'No vocabulary words available for the selected topics.' 
      }
    }

    return { task }
  } catch (error: any) {
    console.error('[Service Worker] Error fetching task:', error)
    
    // Handle API errors gracefully with notification
    const errorMessage = error?.response?.data?.message || error?.message || String(error)
    const isNoVocabularyError = error?.response?.status === 404 && 
                                 error?.response?.data?.error === 'No Vocabulary Found'
    
    if (isNoVocabularyError) {
      try {
        await browser.notifications.create({
          type: 'basic',
          iconUrl: browser.runtime.getURL('icons/icon-48.png'),
          title: 'No Vocabulary Available',
          message: errorMessage || 'No vocabulary words found for your selected topics.',
        })
      } catch (notifError) {
        console.warn('[Service Worker] Failed to show notification:', notifError)
      }
    }
    
    return { error: errorMessage }
  }
}

/**
 * Handle task completed
 */
async function handleTaskCompleted(payload: any): Promise<{ success: boolean }> {
  try {
    const { task, attempts, timeSpent, sessionId, triggerType } = payload

    // Add to history with actual trigger type
    await HistoryService.addEntry({
      taskId: task.id,
      wordId: task.wordId,
      word: task.word,
      definition: task.definition,
      exampleSentence: task.exampleSentence,
      imageUrl: task.imageUrl,
      topic: task.topic,
      topicName: task.topicName,
      difficulty: task.difficulty,
      taskType: task.taskType,
      completedAt: new Date().toISOString(),
      attemptsRequired: attempts,
      correctOnFirstTry: attempts === 1,
      timeSpent,
      sessionId,
      triggerType: triggerType || 'time', // Use actual trigger type from payload
    })

    console.log('[Service Worker] Task completed and saved to history (trigger:', triggerType || 'time', ')')
    return { success: true }
  } catch (error) {
    console.error('[Service Worker] Error handling task completion:', error)
    return { success: false }
  }
}

/**
 * Handle task skipped
 */
async function handleTaskSkipped(payload: any): Promise<{ success: boolean }> {
  try {
    console.log('[Service Worker] Task skipped:', payload)
    // TODO: Track skipped tasks if needed
    return { success: true }
  } catch (error) {
    console.error('[Service Worker] Error handling task skip:', error)
    return { success: false }
  }
}

/**
 * Handle settings updated
 */
async function handleSettingsUpdated(payload: any): Promise<{ success: boolean }> {
  try {
    console.log('[Service Worker] Settings updated:', payload)
    
    // Update trigger interval if changed
    if (payload.triggerInterval !== undefined) {
      await TriggerService.updateInterval(payload.triggerInterval)
      console.log('[Service Worker] Trigger interval updated to:', payload.triggerInterval)
    }
    
    // Notify all tabs about settings change
    const tabs = await browser.tabs.query({})
    for (const tab of tabs) {
      if (tab.id) {
        browser.tabs
          .sendMessage(tab.id, {
            type: MESSAGE_TYPES.SETTINGS_UPDATED,
            payload,
          })
          .catch(() => {
            // Ignore errors for tabs without content script
          })
      }
    }
    return { success: true }
  } catch (error) {
    console.error('[Service Worker] Error handling settings update:', error)
    return { success: false }
  }
}

/**
 * Handle content script ready
 */
async function handleContentScriptReady(sender: browser.Runtime.MessageSender): Promise<{ success: boolean }> {
  try {
    console.log('[Service Worker] Content script ready on tab:', sender.tab?.id)
    // TODO: Initialize tab state, check trigger conditions
    return { success: true }
  } catch (error) {
    console.error('[Service Worker] Error handling content script ready:', error)
    return { success: false }
  }
}

/**
 * Handle alarm events for scheduled tasks
 * Implement chrome.alarms.onAlarm listener
 */
browser.alarms.onAlarm.addListener(async (alarm) => {
  console.log('[Service Worker] Alarm triggered:', alarm.name)

  // Handle vocabulary trigger alarm
  await TriggerService.handleAlarmTrigger(alarm.name)

  // Handle resume alarm
  if (alarm.name === 'vocabularyTrigger-resume') {
    await TriggerService.resume()
  }
})

/**
 * Implement chrome.storage.onChanged listener to update trigger config
 */
browser.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName !== 'sync') {
    return
  }

  console.log('[Service Worker] Storage changed:', Object.keys(changes))

  // Check if settings changed
  if (changes.settings) {
    const newSettings = changes.settings.newValue as ExtensionSettings | undefined
    const oldSettings = changes.settings.oldValue as ExtensionSettings | undefined

    if (!newSettings || !oldSettings) {
      return
    }

    console.log('[Service Worker] Settings changed, updating trigger config')

    // Update trigger interval if changed
    if (newSettings.triggerInterval !== oldSettings.triggerInterval) {
      await TriggerService.updateInterval(newSettings.triggerInterval)
      console.log('[Service Worker] Trigger interval updated to:', newSettings.triggerInterval)
    }

    // If trigger mode changed, reinitialize
    if (
      newSettings.triggerMode !== oldSettings.triggerMode ||
      newSettings.triggerPageCount !== oldSettings.triggerPageCount
    ) {
      await TriggerService.initialize()
      console.log('[Service Worker] Trigger service reinitialized due to mode/page count change')
    }
  }
})

/**
 * Add page-count trigger logic using chrome.webNavigation.onCompleted
 */
browser.webNavigation.onCompleted.addListener(
  async (details) => {
    // Only process main frame navigations (not iframes)
    if (details.frameId !== 0) {
      return
    }

    // Skip chrome:// and extension:// pages
    if (
      details.url.startsWith('chrome://') ||
      details.url.startsWith('chrome-extension://') ||
      details.url.startsWith('about:')
    ) {
      return
    }

    console.log('[Service Worker] Page navigation completed:', details.url)

    try {
      // Increment page count
      TriggerService.incrementPageCount()

      // Check if page count threshold is reached
      await TriggerService.handlePageCountTrigger()
    } catch (error) {
      console.error('[Service Worker] Error handling page navigation:', error)
    }
  },
  {
    url: [{ schemes: ['http', 'https'] }],
  }
)

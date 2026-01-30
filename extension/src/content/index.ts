import browser from 'webextension-polyfill'
import { createApp, type App as VueApp } from 'vue'
import App from './App.vue'
import { MESSAGE_TYPES } from '../constants/defaults'
import type { VocabularyTask } from '../types'

console.log('[Content Script] Loaded on:', window.location.href)

// Shadow DOM host and Vue app instance
let shadowHost: HTMLDivElement | null = null
let shadowRoot: ShadowRoot | null = null
let vueApp: VueApp | null = null
let currentTask: VocabularyTask | null = null
let sessionId: string | null = null
let startTime: number | null = null
let triggerType: 'time' | 'pageCount' = 'time'

/**
 * Create shadow DOM for style isolation
 */
function createShadowDOM(): ShadowRoot {
  if (shadowRoot && shadowHost?.isConnected) {
    return shadowRoot
  }

  // Remove existing shadow host if present
  if (shadowHost) {
    shadowHost.remove()
  }

  // Create shadow host element
  shadowHost = document.createElement('div')
  shadowHost.id = 'learn-to-unlock-root'
  shadowHost.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 2147483647;
    pointer-events: none;
  `

  // Attach shadow root
  shadowRoot = shadowHost.attachShadow({ mode: 'open' })

  // Inject CSS into shadow DOM by fetching and injecting directly
  const cssUrl = browser.runtime.getURL('src/assets/main.css')
  fetch(cssUrl)
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.text()
    })
    .then(cssText => {
      const style = document.createElement('style')
      style.textContent = cssText
      if (shadowRoot) {
        shadowRoot.appendChild(style)
      }
    })
    .catch(error => {
      console.error('[Content Script] Failed to load CSS:', error, 'URL:', cssUrl)
      const fallbackStyle = document.createElement('style')
      fallbackStyle.textContent = `
        * { box-sizing: border-box; margin: 0; padding: 0; }
        :host { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; }
        body, #app { margin: 0; padding: 0; }
      `
      if (shadowRoot) {
        shadowRoot.appendChild(fallbackStyle)
      }
    })
  
  // Apply dark mode to shadow DOM
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const applyDarkMode = (isDark: boolean) => {
      if (shadowHost) {
        if (isDark) {
          shadowHost.classList.add('dark')
        } else {
          shadowHost.classList.remove('dark')
        }
      }
    }
    applyDarkMode(mediaQuery.matches)
    mediaQuery.addEventListener('change', (e) => {
      applyDarkMode(e.matches)
    })
  }

  // Append to document body
  document.body.appendChild(shadowHost)

  return shadowRoot
}

/**
 * Mount Vue app in shadow DOM
 */
function mountVueApp() {
  if (vueApp) {
    return
  }

  const root = createShadowDOM()

  // Create mount point
  const mountPoint = document.createElement('div')
  mountPoint.id = 'app'
  root.appendChild(mountPoint)

  // Create and mount Vue app
  vueApp = createApp(App)
  
  // Provide global state
  vueApp.provide('currentTask', () => currentTask)
  vueApp.provide('onTaskComplete', handleTaskComplete)
  vueApp.provide('onTaskSkip', handleTaskSkip)

  vueApp.mount(mountPoint)
}

/**
 * Listen for messages from service worker
 */
browser.runtime.onMessage.addListener((message: any) => {
  console.log('[Content Script] Message received:', message.type)

  switch (message.type) {
    case MESSAGE_TYPES.SHOW_OVERLAY:
      showOverlay(message.payload)
      break
    case MESSAGE_TYPES.HIDE_OVERLAY:
      hideOverlay()
      break
    case MESSAGE_TYPES.SETTINGS_UPDATED:
      // Handle settings update if needed
      break
    default:
      console.warn('[Content Script] Unknown message type:', message.type)
  }
})

/**
 * Show overlay with task
 */
function showOverlay(payload: any) {
  console.log('[Content Script] Showing overlay')

  currentTask = payload.task
  sessionId = payload.sessionId
  startTime = payload.startTime
  triggerType = payload.triggerType || 'time' // Store trigger type

  // Mount Vue app if not already mounted
  if (!vueApp) {
    mountVueApp()
  }

  // Trigger overlay display
  window.dispatchEvent(new CustomEvent('learn-to-unlock:show', {
    detail: { task: currentTask, sessionId, startTime }
  }))
}

/**
 * Hide overlay
 */
function hideOverlay() {
  console.log('[Content Script] Hiding overlay')
  window.dispatchEvent(new CustomEvent('learn-to-unlock:hide'))
}

/**
 * Handle task completion
 */
function handleTaskComplete(attempts: number, timeSpent: number) {
  console.log('[Content Script] Task completed:', { attempts, timeSpent, triggerType })

  // Send completion message to service worker with trigger type
  browser.runtime.sendMessage({
    type: MESSAGE_TYPES.TASK_COMPLETED,
    payload: {
      task: currentTask,
      attempts,
      timeSpent,
      sessionId,
      triggerType, // Include trigger type for history tracking
      correctOnFirstTry: attempts === 1,
    },
  }).catch((error: any) => {
    const message = error?.message || String(error)
    if (message.includes('Extension context invalidated')) {
      console.warn('[Content Script] Completion message skipped: extension context invalidated')
      return
    }
    console.error('[Content Script] Failed to send completion message:', error)
  })

  // Hide overlay
  hideOverlay()

  // Clear current task
  currentTask = null
  sessionId = null
  startTime = null
  triggerType = 'time' // Reset to default
}

/**
 * Handle task skip
 */
function handleTaskSkip() {
  console.log('[Content Script] Task skipped')

  // Send skip message to service worker
  browser.runtime.sendMessage({
    type: MESSAGE_TYPES.TASK_SKIPPED,
    payload: {
      task: currentTask,
      sessionId,
    },
  }).catch((error: any) => {
    const message = error?.message || String(error)
    if (message.includes('Extension context invalidated')) {
      console.warn('[Content Script] Skip message skipped: extension context invalidated')
      return
    }
    console.error('[Content Script] Failed to send skip message:', error)
  })

  // Hide overlay
  hideOverlay()

  // Clear current task
  currentTask = null
  sessionId = null
  startTime = null
}

// Notify background that content script is ready
browser.runtime.sendMessage({
  type: MESSAGE_TYPES.CONTENT_SCRIPT_READY,
  payload: { url: window.location.href },
}).catch(() => {
  // Ignore errors if background is not ready
})

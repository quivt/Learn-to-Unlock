import browser from 'webextension-polyfill'

export type NotificationType = 'success' | 'error' | 'warning' | 'info'

export interface NotificationOptions {
  type?: NotificationType
  duration?: number // milliseconds, 0 = persistent
  action?: {
    label: string
    onClick: () => void
  }
}

/**
 * Notification Service
 */
export class NotificationService {
  private static notificationId = 0
  private static activeNotifications = new Map<number, HTMLDivElement>()

  /**
   * Show toast notification
   */
  static show(message: string, options: NotificationOptions = {}): number {
    // Service worker / non-DOM environments must not use document APIs
    if (typeof document === 'undefined') {
      // Best-effort fallback to browser notifications (non-blocking)
      this.showBrowserNotification('Learn to Unlock', message, options.type || 'info').catch(() => {})
      return 0
    }

    const id = ++this.notificationId
    const type = options.type || 'info'
    const duration = options.duration ?? 3000

    // Create toast element
    const toast = document.createElement('div')
    toast.className = `toast toast-${type}`
    toast.setAttribute('role', type === 'error' ? 'alert' : 'status')
    toast.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite')
    toast.innerHTML = `
      <div class="toast-content">
        <span class="toast-message">${this.escapeHtml(message)}</span>
        ${options.action ? `<button class="toast-action">${this.escapeHtml(options.action.label)}</button>` : ''}
        <button class="toast-close" aria-label="Close notification">×</button>
      </div>
    `

    // Add to document
    const container = this.getOrCreateContainer()
    container.appendChild(toast)

    // Animate in
    requestAnimationFrame(() => {
      toast.classList.add('toast-visible')
    })

    // Handle close
    const closeBtn = toast.querySelector('.toast-close')
    closeBtn?.addEventListener('click', () => {
      this.hide(id)
    })

    // Handle action
    if (options.action) {
      const actionBtn = toast.querySelector('.toast-action')
      actionBtn?.addEventListener('click', () => {
        options.action!.onClick()
        this.hide(id)
      })
    }

    // Auto-hide after duration
    if (duration > 0) {
      setTimeout(() => {
        this.hide(id)
      }, duration)
    }

    this.activeNotifications.set(id, toast)
    return id
  }

  /**
   * Hide notification
   */
  static hide(id: number): void {
    const toast = this.activeNotifications.get(id)
    if (!toast) return

    toast.classList.remove('toast-visible')
    setTimeout(() => {
      toast.remove()
      this.activeNotifications.delete(id)
    }, 300) // Match CSS transition duration
  }

  /**
   * Show success notification
   */
  static success(message: string, options?: Omit<NotificationOptions, 'type'>): number {
    return this.show(message, { ...options, type: 'success' })
  }

  /**
   * Show error notification
   */
  static error(message: string, options?: Omit<NotificationOptions, 'type'>): number {
    return this.show(message, { ...options, type: 'error', duration: options?.duration ?? 5000 })
  }

  /**
   * Show warning notification
   */
  static warning(message: string, options?: Omit<NotificationOptions, 'type'>): number {
    return this.show(message, { ...options, type: 'warning' })
  }

  /**
   * Show info notification
   */
  static info(message: string, options?: Omit<NotificationOptions, 'type'>): number {
    return this.show(message, { ...options, type: 'info' })
  }

  /**
   * Show browser notification (chrome.notifications API)
   */
  static async showBrowserNotification(
    title: string,
    message: string,
    type: NotificationType = 'info'
  ): Promise<string | null> {
    try {
      const notificationId = await browser.notifications.create({
        type: 'basic',
        iconUrl: browser.runtime.getURL('icons/icon-48.png'),
        title,
        message,
      })
      return notificationId
    } catch (error) {
      console.error('[NotificationService] Error showing browser notification:', error)
      // In DOM contexts, fallback to toast; in service worker, just swallow
      if (typeof document !== 'undefined') {
        this.show(message, { type })
      }
      return null
    }
  }

  /**
   * Get or create notification container
   */
  private static getOrCreateContainer(): HTMLElement {
    if (typeof document === 'undefined') {
      throw new Error('Toast container is not available in this environment')
    }

    let container = document.getElementById('toast-container')
    if (!container) {
      container = document.createElement('div')
      container.id = 'toast-container'
      container.className = 'toast-container'
      document.body.appendChild(container)
    }
    return container
  }

  /**
   * Escape HTML to prevent XSS
   */
  private static escapeHtml(text: string): string {
    if (typeof document === 'undefined') {
      return text
    }

    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
  }
}

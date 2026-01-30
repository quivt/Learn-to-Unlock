import { NotificationService } from './NotificationService'

export class OfflineService {
  private static _isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true
  private static listeners: Array<(isOnline: boolean) => void> = []

  /**
   * Initialize offline detection
   */
  static initialize(): void {
    // Service workers don't have window object, use self or global scope
    const globalScope = typeof self !== 'undefined' ? self : typeof window !== 'undefined' ? window : null
    
    if (!globalScope) {
      console.warn('[OfflineService] No global scope available, skipping initialization')
      return
    }

    // Check if we're in a service worker context
    if (typeof window === 'undefined' && typeof self !== 'undefined') {
      // Service worker context - use self
      self.addEventListener('online', () => {
        console.log('[OfflineService] Connection restored')
        this._isOnline = true
        this.notifyListeners(true)
      })

      self.addEventListener('offline', () => {
        console.log('[OfflineService] Connection lost')
        this._isOnline = false
        this.notifyListeners(false)
      })

      // Initial check
      this._isOnline = navigator.onLine
      console.log('[OfflineService] Initialized in service worker context')
    } else if (typeof window !== 'undefined') {
      // Window context - use window
      window.addEventListener('online', () => {
        console.log('[OfflineService] Connection restored')
        this._isOnline = true
        this.notifyListeners(true)
        NotificationService.success('Connection restored. You can continue learning!')
      })

      window.addEventListener('offline', () => {
        console.log('[OfflineService] Connection lost')
        this._isOnline = false
        this.notifyListeners(false)
        NotificationService.warning('You are offline. Some features may be unavailable.')
      })

      // Initial check
      this._isOnline = navigator.onLine
      console.log('[OfflineService] Initialized in window context')
    }
  }

  /**
   * Check if currently online
   */
  static isCurrentlyOnline(): boolean {
    if (typeof navigator !== 'undefined') {
      return navigator.onLine
    }
    return this._isOnline
  }

  /**
   * Check if currently online (alias for compatibility)
   */
  static isOnline(): boolean {
    return this.isCurrentlyOnline()
  }

  /**
   * Add listener for online/offline changes
   */
  static onStatusChange(callback: (isOnline: boolean) => void): () => void {
    this.listeners.push(callback)
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(callback)
      if (index > -1) {
        this.listeners.splice(index, 1)
      }
    }
  }

  /**
   * Notify all listeners
   */
  private static notifyListeners(isOnline: boolean): void {
    this.listeners.forEach((callback) => {
      try {
        callback(isOnline)
      } catch (error) {
        console.error('[OfflineService] Error in listener:', error)
      }
    })
  }
}

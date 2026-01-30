import browser from 'webextension-polyfill'

/**
 * Storage utility wrapper for chrome.storage.sync and chrome.storage.local
 */

export type StorageArea = 'sync' | 'local'

/**
 * Get item from storage
 */
export async function getStorage<T>(
  key: string,
  area: StorageArea = 'sync'
): Promise<T | null> {
  try {
    const result = await browser.storage[area].get(key)
    return (result[key] as T) ?? null
  } catch (error) {
    console.error(`Error getting storage key "${key}":`, error)
    return null
  }
}

/**
 * Get multiple items from storage
 */
export async function getStorageMultiple<T extends Record<string, any>>(
  keys: string[],
  area: StorageArea = 'sync'
): Promise<Partial<T>> {
  try {
    const result = await browser.storage[area].get(keys)
    return result as Partial<T>
  } catch (error) {
    console.error('Error getting multiple storage keys:', error)
    return {}
  }
}

/**
 * Get all items from storage
 */
export async function getStorageAll<T extends Record<string, any>>(
  area: StorageArea = 'sync'
): Promise<T> {
  try {
    const result = await browser.storage[area].get(null)
    return result as T
  } catch (error) {
    console.error('Error getting all storage:', error)
    return {} as T
  }
}

/**
 * Set item in storage
 */
export async function setStorage<T>(
  key: string,
  value: T,
  area: StorageArea = 'sync'
): Promise<boolean> {
  try {
    await browser.storage[area].set({ [key]: value })
    return true
  } catch (error) {
    console.error(`Error setting storage key "${key}":`, error)
    return false
  }
}

/**
 * Set multiple items in storage
 */
export async function setStorageMultiple<T extends Record<string, any>>(
  items: T,
  area: StorageArea = 'sync'
): Promise<boolean> {
  try {
    await browser.storage[area].set(items)
    return true
  } catch (error) {
    console.error('Error setting multiple storage keys:', error)
    return false
  }
}

/**
 * Remove item from storage
 */
export async function removeStorage(
  key: string | string[],
  area: StorageArea = 'sync'
): Promise<boolean> {
  try {
    await browser.storage[area].remove(key)
    return true
  } catch (error) {
    console.error(`Error removing storage key "${key}":`, error)
    return false
  }
}

/**
 * Clear all items from storage
 */
export async function clearStorage(area: StorageArea = 'sync'): Promise<boolean> {
  try {
    await browser.storage[area].clear()
    return true
  } catch (error) {
    console.error(`Error clearing storage area "${area}":`, error)
    return false
  }
}

/**
 * Listen for storage changes
 */
export function onStorageChange(
  callback: (
    changes: Record<string, browser.Storage.StorageChange>,
    areaName: string
  ) => void
): void {
  browser.storage.onChanged.addListener(callback)
}

/**
 * Remove storage change listener
 */
export function removeStorageChangeListener(
  callback: (
    changes: Record<string, browser.Storage.StorageChange>,
    areaName: string
  ) => void
): void {
  browser.storage.onChanged.removeListener(callback)
}

/**
 * Get storage usage info
 */
export async function getStorageInfo(
  area: StorageArea = 'sync'
): Promise<{ bytesInUse: number }> {
  try {
    const bytesInUse = await browser.storage[area].getBytesInUse(null)
    return { bytesInUse }
  } catch (error) {
    console.error('Error getting storage info:', error)
    return { bytesInUse: 0 }
  }
}

/**
 * Storage keys constants
 */
export const STORAGE_KEYS = {
  SETTINGS: 'settings',
  SELECTED_TOPICS: 'selectedTopics',
  WHITELIST: 'whitelist',
  BLACKLIST: 'blacklist',
  STATISTICS: 'statistics',
  LAST_TASK_TIME: 'lastTaskTime',
  TASK_COUNT: 'taskCount',
} as const

export type StorageKey = typeof STORAGE_KEYS[keyof typeof STORAGE_KEYS]

/**
 * IndexedDB Database Schema using Dexie
 * Stores learning history and statistics
 */

import Dexie, { type Table } from 'dexie'
import type { HistoryEntry, LearningStatistics } from '../types'
import { DB_CONFIG } from '../constants/defaults'

/**
 * Database class extending Dexie
 */
export class LearnToUnlockDatabase extends Dexie {
  // Declare tables
  history!: Table<HistoryEntry, number>
  statistics!: Table<LearningStatistics, string>

  constructor() {
    super(DB_CONFIG.NAME)

    // Define database schema
    this.version(DB_CONFIG.VERSION).stores({
      // History table with indexes
      history: '++id, taskId, wordId, word, topic, difficulty, taskType, completedAt, sessionId, correctOnFirstTry',
      
      // Statistics table (single row with 'current' key)
      statistics: 'id, lastUpdated',
    })
  }
}

// Create database instance
export const db = new LearnToUnlockDatabase()

/**
 * Initialize database
 */
export async function initDatabase(): Promise<void> {
  try {
    await db.open()
    console.log('[Database] Initialized successfully')
  } catch (error) {
    console.error('[Database] Failed to initialize:', error)
    throw error
  }
}

/**
 * Clear all data from database
 */
export async function clearDatabase(): Promise<void> {
  try {
    await db.history.clear()
    await db.statistics.clear()
    console.log('[Database] Cleared all data')
  } catch (error) {
    console.error('[Database] Failed to clear:', error)
    throw error
  }
}

/**
 * Get database size info
 */
export async function getDatabaseInfo(): Promise<{
  historyCount: number
  statisticsCount: number
}> {
  try {
    const historyCount = await db.history.count()
    const statisticsCount = await db.statistics.count()

    return {
      historyCount,
      statisticsCount,
    }
  } catch (error) {
    console.error('[Database] Failed to get info:', error)
    return {
      historyCount: 0,
      statisticsCount: 0,
    }
  }
}

/**
 * Export database to JSON
 */
export async function exportDatabase(): Promise<{
  history: HistoryEntry[]
  statistics: LearningStatistics[]
}> {
  try {
    const history = await db.history.toArray()
    const statistics = await db.statistics.toArray()

    return {
      history,
      statistics,
    }
  } catch (error) {
    console.error('[Database] Failed to export:', error)
    throw error
  }
}

/**
 * Import database from JSON
 */
export async function importDatabase(data: {
  history: HistoryEntry[]
  statistics: LearningStatistics[]
}): Promise<void> {
  try {
    // Clear existing data
    await clearDatabase()

    // Import new data
    await db.history.bulkAdd(data.history)
    await db.statistics.bulkAdd(data.statistics)

    console.log('[Database] Import completed')
  } catch (error) {
    console.error('[Database] Failed to import:', error)
    throw error
  }
}

export default db

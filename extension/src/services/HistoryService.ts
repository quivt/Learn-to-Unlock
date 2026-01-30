import { db } from '../db'
import type { HistoryEntry, HistoryFilter, LearningStatistics } from '../types'
import { format } from 'date-fns'

export class HistoryService {
  /**
   * Add a new history entry
   */
  static async addEntry(entry: Omit<HistoryEntry, 'id'>): Promise<number> {
    try {
      const id = await db.history.add(entry as HistoryEntry)
      console.log('[HistoryService] Entry added:', id)

      // Update statistics after adding entry
      await this.updateStatistics()

      return id
    } catch (error) {
      console.error('[HistoryService] Error adding entry:', error)
      throw error
    }
  }

  /**
   * Get all history entries
   */
  static async getAllEntries(): Promise<HistoryEntry[]> {
    try {
      return await db.history.orderBy('completedAt').reverse().toArray()
    } catch (error) {
      console.error('[HistoryService] Error getting all entries:', error)
      return []
    }
  }

  /**
   * Get history entries with filters
   */
  static async getFilteredEntries(filter: HistoryFilter): Promise<HistoryEntry[]> {
    try {
      let collection = db.history.toCollection()

      // Apply topic filter
      if (filter.topic) {
        collection = db.history.where('topic').equals(filter.topic)
      }

      // Apply difficulty filter
      if (filter.difficulty) {
        collection = collection.filter((entry) => entry.difficulty === filter.difficulty)
      }

      // Apply task type filter
      if (filter.taskType) {
        collection = collection.filter((entry) => entry.taskType === filter.taskType)
      }

      // Apply date range filter
      if (filter.dateFrom || filter.dateTo) {
        collection = collection.filter((entry) => {
          const entryDate = new Date(entry.completedAt)
          if (filter.dateFrom && entryDate < new Date(filter.dateFrom)) return false
          if (filter.dateTo && entryDate > new Date(filter.dateTo)) return false
          return true
        })
      }

      // Apply correct on first try filter
      if (filter.correctOnFirstTry !== undefined) {
        collection = collection.filter(
          (entry) => entry.correctOnFirstTry === filter.correctOnFirstTry
        )
      }

      const entries = await collection.toArray()
      return entries.sort((a, b) => 
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
      )
    } catch (error) {
      console.error('[HistoryService] Error getting filtered entries:', error)
      return []
    }
  }

  /**
   * Get entry by ID
   */
  static async getEntryById(id: number): Promise<HistoryEntry | undefined> {
    try {
      return await db.history.get(id)
    } catch (error) {
      console.error('[HistoryService] Error getting entry by ID:', error)
      return undefined
    }
  }

  /**
   * Get entries by word
   */
  static async getEntriesByWord(word: string): Promise<HistoryEntry[]> {
    try {
      return await db.history
        .where('word')
        .equalsIgnoreCase(word)
        .reverse()
        .sortBy('completedAt')
    } catch (error) {
      console.error('[HistoryService] Error getting entries by word:', error)
      return []
    }
  }

  /**
   * Get entries by topic
   */
  static async getEntriesByTopic(topic: string): Promise<HistoryEntry[]> {
    try {
      return await db.history
        .where('topic')
        .equals(topic)
        .reverse()
        .sortBy('completedAt')
    } catch (error) {
      console.error('[HistoryService] Error getting entries by topic:', error)
      return []
    }
  }

  /**
   * Get entries by session ID
   */
  static async getEntriesBySession(sessionId: string): Promise<HistoryEntry[]> {
    try {
      return await db.history
        .where('sessionId')
        .equals(sessionId)
        .sortBy('completedAt')
    } catch (error) {
      console.error('[HistoryService] Error getting entries by session:', error)
      return []
    }
  }

  /**
   * Get entries for a specific date range
   */
  static async getEntriesByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<HistoryEntry[]> {
    try {
      const entries = await db.history.toArray()
      return entries
        .filter((entry) => {
          const entryDate = new Date(entry.completedAt)
          return entryDate >= startDate && entryDate <= endDate
        })
        .sort((a, b) => 
          new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
        )
    } catch (error) {
      console.error('[HistoryService] Error getting entries by date range:', error)
      return []
    }
  }

  /**
   * Get today's entries
   */
  static async getTodayEntries(): Promise<HistoryEntry[]> {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    return await this.getEntriesByDateRange(today, tomorrow)
  }

  /**
   * Get this week's entries
   */
  static async getWeekEntries(): Promise<HistoryEntry[]> {
    const today = new Date()
    const startOfWeek = new Date(today)
    startOfWeek.setDate(today.getDate() - today.getDay())
    startOfWeek.setHours(0, 0, 0, 0)

    return await this.getEntriesByDateRange(startOfWeek, today)
  }

  /**
   * Get this month's entries
   */
  static async getMonthEntries(): Promise<HistoryEntry[]> {
    const today = new Date()
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

    return await this.getEntriesByDateRange(startOfMonth, today)
  }

  /**
   * Delete entry by ID
   */
  static async deleteEntry(id: number): Promise<void> {
    try {
      await db.history.delete(id)
      await this.updateStatistics()
      console.log('[HistoryService] Entry deleted:', id)
    } catch (error) {
      console.error('[HistoryService] Error deleting entry:', error)
      throw error
    }
  }

  /**
   * Clear all history
   */
  static async clearHistory(): Promise<void> {
    try {
      await db.history.clear()
      await this.updateStatistics()
      console.log('[HistoryService] History cleared')
    } catch (error) {
      console.error('[HistoryService] Error clearing history:', error)
      throw error
    }
  }

  /**
   * Get statistics
   */
  static async getStatistics(): Promise<LearningStatistics | null> {
    try {
      const stats = await db.statistics.get('current')
      return stats || null
    } catch (error) {
      console.error('[HistoryService] Error getting statistics:', error)
      return null
    }
  }

  /**
   * Update statistics based on history
   */
  static async updateStatistics(): Promise<void> {
    try {
      const allEntries = await this.getAllEntries()

      if (allEntries.length === 0) {
        // No entries, clear statistics
        await db.statistics.put({
          totalWordsLearned: 0,
          totalTasksCompleted: 0,
          currentStreak: 0,
          longestStreak: 0,
          averageAccuracy: 0,
          firstTrySuccessRate: 0,
          averageTimePerTask: 0,
          topicStats: {},
          difficultyStats: {
            beginner: { count: 0, accuracy: 0 },
            intermediate: { count: 0, accuracy: 0 },
            advanced: { count: 0, accuracy: 0 },
          },
          dailyActivity: [],
          lastUpdated: new Date().toISOString(),
        })
        return
      }

      // Calculate unique words learned
      const uniqueWords = new Set(allEntries.map((e) => e.wordId))
      const totalWordsLearned = uniqueWords.size

      // Calculate total tasks
      const totalTasksCompleted = allEntries.length

      // Calculate streaks
      const { currentStreak, longestStreak } = this.calculateStreaks(allEntries)

      // Calculate first try success rate
      const firstTrySuccesses = allEntries.filter((e) => e.correctOnFirstTry).length
      const firstTrySuccessRate = (firstTrySuccesses / totalTasksCompleted) * 100

      // Calculate average accuracy (inverse of attempts)
      const totalAttempts = allEntries.reduce((sum, e) => sum + e.attemptsRequired, 0)
      const averageAccuracy = ((totalTasksCompleted / totalAttempts) * 100)

      // Calculate average time per task
      const totalTime = allEntries.reduce((sum, e) => sum + e.timeSpent, 0)
      const averageTimePerTask = totalTime / totalTasksCompleted

      // Calculate topic stats
      const topicStats: Record<string, { wordsLearned: number; tasksCompleted: number; accuracy: number }> = {}
      for (const entry of allEntries) {
        if (!topicStats[entry.topic]) {
          topicStats[entry.topic] = { wordsLearned: 0, tasksCompleted: 0, accuracy: 0 }
        }
        const stats = topicStats[entry.topic]
        if (stats) {
          stats.tasksCompleted++
          stats.accuracy += (1 / entry.attemptsRequired) * 100
        }
      }

      // Calculate average accuracy for each topic
      for (const topic in topicStats) {
        const uniqueWordsInTopic = new Set(
          allEntries.filter((e) => e.topic === topic).map((e) => e.wordId)
        )
        const stats = topicStats[topic]
        if (stats) {
          stats.wordsLearned = uniqueWordsInTopic.size
          stats.accuracy = stats.accuracy / stats.tasksCompleted
        }
      }

      // Calculate difficulty stats
      const difficultyStats: LearningStatistics['difficultyStats'] = {
        beginner: this.calculateDifficultyStats(allEntries, 'beginner'),
        intermediate: this.calculateDifficultyStats(allEntries, 'intermediate'),
        advanced: this.calculateDifficultyStats(allEntries, 'advanced'),
      }

      // Calculate daily activity (last 30 days)
      const dailyActivity = this.calculateDailyActivity(allEntries, 30)

      // Get first task date
      const firstTaskDate = allEntries[allEntries.length - 1]?.completedAt

      const statistics: LearningStatistics = {
        totalWordsLearned,
        totalTasksCompleted,
        currentStreak,
        longestStreak,
        averageAccuracy,
        firstTrySuccessRate,
        averageTimePerTask,
        topicStats,
        difficultyStats,
        dailyActivity,
        lastUpdated: new Date().toISOString(),
        firstTaskDate,
      }

      await db.statistics.put({ id: 'current', ...statistics } as any)
      console.log('[HistoryService] Statistics updated')
    } catch (error) {
      console.error('[HistoryService] Error updating statistics:', error)
    }
  }

  /**
   * Calculate streaks from entries
   */
  private static calculateStreaks(entries: HistoryEntry[]): {
    currentStreak: number
    longestStreak: number
  } {
    if (entries.length === 0) return { currentStreak: 0, longestStreak: 0 }

    // Get unique dates
    const dates = Array.from(
      new Set(
        entries.map((e) => format(new Date(e.completedAt), 'yyyy-MM-dd'))
      )
    ).sort()

    let currentStreak = 0
    let longestStreak = 0
    let tempStreak = 1

    const today = format(new Date(), 'yyyy-MM-dd')

    for (let i = dates.length - 1; i > 0; i--) {
      const dateStr1 = dates[i]
      const dateStr2 = dates[i - 1]
      if (!dateStr1 || !dateStr2) continue
      
      const date1 = new Date(dateStr1)
      const date2 = new Date(dateStr2)
      const diffDays = Math.floor((date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24))

      if (diffDays === 1) {
        tempStreak++
      } else {
        longestStreak = Math.max(longestStreak, tempStreak)
        tempStreak = 1
      }
    }

    longestStreak = Math.max(longestStreak, tempStreak)

    // Calculate current streak
    const lastDate = dates[dates.length - 1]
    if (lastDate === today) {
      currentStreak = 1
      for (let i = dates.length - 1; i > 0; i--) {
        const dateStr1 = dates[i]
        const dateStr2 = dates[i - 1]
        if (!dateStr1 || !dateStr2) break
        
        const date1 = new Date(dateStr1)
        const date2 = new Date(dateStr2)
        const diffDays = Math.floor((date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24))

        if (diffDays === 1) {
          currentStreak++
        } else {
          break
        }
      }
    }

    return { currentStreak, longestStreak }
  }

  /**
   * Calculate difficulty stats
   */
  private static calculateDifficultyStats(
    entries: HistoryEntry[],
    difficulty: 'beginner' | 'intermediate' | 'advanced'
  ): { count: number; accuracy: number } {
    const filtered = entries.filter((e) => e.difficulty === difficulty)
    if (filtered.length === 0) return { count: 0, accuracy: 0 }

    const totalAttempts = filtered.reduce((sum, e) => sum + e.attemptsRequired, 0)
    const accuracy = (filtered.length / totalAttempts) * 100

    return { count: filtered.length, accuracy }
  }

  /**
   * Calculate daily activity for last N days
   */
  private static calculateDailyActivity(
    entries: HistoryEntry[],
    days: number
  ): Array<{ date: string; tasksCompleted: number; wordsLearned: number }> {
    const today = new Date()
    const activity: Array<{ date: string; tasksCompleted: number; wordsLearned: number }> = []

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = format(date, 'yyyy-MM-dd')

      const dayEntries = entries.filter(
        (e) => format(new Date(e.completedAt), 'yyyy-MM-dd') === dateStr
      )

      const uniqueWords = new Set(dayEntries.map((e) => e.wordId))

      activity.push({
        date: dateStr,
        tasksCompleted: dayEntries.length,
        wordsLearned: uniqueWords.size,
      })
    }

    return activity
  }

  /**
   * Search history by word or definition
   */
  static async searchHistory(query: string): Promise<HistoryEntry[]> {
    try {
      const allEntries = await this.getAllEntries()
      const lowercaseQuery = query.toLowerCase()

      return allEntries.filter(
        (entry) =>
          entry.word.toLowerCase().includes(lowercaseQuery) ||
          entry.definition.toLowerCase().includes(lowercaseQuery)
      )
    } catch (error) {
      console.error('[HistoryService] Error searching history:', error)
      return []
    }
  }
}

export default HistoryService

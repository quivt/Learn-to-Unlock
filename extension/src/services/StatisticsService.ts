import { HistoryService } from './HistoryService'
import type { HistoryEntry, LearningStatistics } from '../types'

export class StatisticsService {
  /**
   * Get comprehensive statistics from history
   */
  static async getStatistics(): Promise<LearningStatistics> {
    try {
      const entries = await HistoryService.getAllEntries()

      if (entries.length === 0) {
        return this.getEmptyStatistics()
      }

      // Calculate overall metrics
      const totalWordsLearned = this.getUniqueWordsCount(entries)
      const totalTasksCompleted = entries.length

      // Calculate learning streak
      const { currentStreak, longestStreak } = this.calculateStreak(entries)

      // Calculate performance metrics
      const averageAccuracy = this.calculateAverageAccuracy(entries)
      const firstTrySuccessRate = this.calculateFirstTrySuccessRate(entries)
      const averageTimePerTask = this.calculateAverageTimePerTask(entries)

      // Calculate topic breakdown
      const topicStats = this.calculateTopicStats(entries)

      // Calculate difficulty breakdown
      const difficultyStats = this.calculateDifficultyStats(entries)

      // Calculate daily activity (last 30 days)
      const dailyActivity = this.calculateDailyActivity(entries)

      // Get first task date
      const firstTaskDate = entries.length > 0
        ? entries[entries.length - 1]?.completedAt
        : undefined

      return {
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
    } catch (error) {
      console.error('[StatisticsService] Error computing statistics:', error)
      return this.getEmptyStatistics()
    }
  }

  /**
   * Calculate learning streak (consecutive days with learning)
   */
  private static calculateStreak(entries: HistoryEntry[]): {
    currentStreak: number
    longestStreak: number
  } {
    if (entries.length === 0) {
      return { currentStreak: 0, longestStreak: 0 }
    }

    // Group entries by date
    const entriesByDate = new Map<string, HistoryEntry[]>()
    for (const entry of entries) {
      const date = this.getDateString(entry.completedAt)
      if (!entriesByDate.has(date)) {
        entriesByDate.set(date, [])
      }
      entriesByDate.get(date)!.push(entry)
    }

    // Get sorted unique dates
    const dates = Array.from(entriesByDate.keys()).sort()

    // Calculate current streak (from today backwards)
    let currentStreak = 0
    const today = this.getDateString(new Date().toISOString())
    let checkDate = new Date(today)

    while (true) {
      const dateStr = this.getDateString(checkDate.toISOString())
      if (entriesByDate.has(dateStr)) {
        currentStreak++
        checkDate.setDate(checkDate.getDate() - 1)
      } else {
        // If today has no entries, check if yesterday had entries
        if (dateStr === today && currentStreak === 0) {
          checkDate.setDate(checkDate.getDate() - 1)
          continue
        }
        break
      }
    }

    // Calculate longest streak
    let longestStreak = 0
    let currentRun = 0
    let lastDate: Date | null = null

    for (const dateStr of dates) {
      const date = new Date(dateStr)
      if (lastDate === null) {
        currentRun = 1
      } else {
        const daysDiff = Math.floor(
          (date.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
        )
        if (daysDiff === 1) {
          currentRun++
        } else {
          longestStreak = Math.max(longestStreak, currentRun)
          currentRun = 1
        }
      }
      lastDate = date
    }
    longestStreak = Math.max(longestStreak, currentRun)

    return { currentStreak, longestStreak }
  }

  /**
   * Get unique words count
   */
  private static getUniqueWordsCount(entries: HistoryEntry[]): number {
    const uniqueWords = new Set(entries.map((e) => e.word.toLowerCase()))
    return uniqueWords.size
  }

  /**
   * Calculate average accuracy
   */
  private static calculateAverageAccuracy(entries: HistoryEntry[]): number {
    if (entries.length === 0) return 0

    const totalAccuracy = entries.reduce((sum, entry) => {
      // Accuracy is 1 if correct on first try, otherwise based on attempts
      const accuracy = entry.correctOnFirstTry
        ? 1
        : Math.max(0, 1 - (entry.attemptsRequired - 1) * 0.2)
      return sum + accuracy
    }, 0)

    return Math.round((totalAccuracy / entries.length) * 100) / 100
  }

  /**
   * Calculate first try success rate
   */
  private static calculateFirstTrySuccessRate(entries: HistoryEntry[]): number {
    if (entries.length === 0) return 0

    const firstTryCount = entries.filter((e) => e.correctOnFirstTry).length
    return Math.round((firstTryCount / entries.length) * 100) / 100
  }

  /**
   * Calculate average time per task
   */
  private static calculateAverageTimePerTask(entries: HistoryEntry[]): number {
    if (entries.length === 0) return 0

    const totalTime = entries.reduce((sum, entry) => sum + entry.timeSpent, 0)
    return Math.round(totalTime / entries.length)
  }

  /**
   * Calculate topic statistics
   */
  private static calculateTopicStats(
    entries: HistoryEntry[]
  ): Record<string, { wordsLearned: number; tasksCompleted: number; accuracy: number }> {
    const topicMap = new Map<
      string,
      { entries: HistoryEntry[]; words: Set<string> }
    >()

    for (const entry of entries) {
      if (!topicMap.has(entry.topic)) {
        topicMap.set(entry.topic, { entries: [], words: new Set() })
      }
      const topicData = topicMap.get(entry.topic)!
      topicData.entries.push(entry)
      topicData.words.add(entry.word.toLowerCase())
    }

    const topicStats: Record<
      string,
      { wordsLearned: number; tasksCompleted: number; accuracy: number }
    > = {}

    for (const [topic, data] of topicMap.entries()) {
      const accuracy = this.calculateAverageAccuracy(data.entries)
      topicStats[topic] = {
        wordsLearned: data.words.size,
        tasksCompleted: data.entries.length,
        accuracy,
      }
    }

    return topicStats
  }

  /**
   * Calculate difficulty statistics
   */
  private static calculateDifficultyStats(entries: HistoryEntry[]): {
    beginner: { count: number; accuracy: number }
    intermediate: { count: number; accuracy: number }
    advanced: { count: number; accuracy: number }
  } {
    const difficultyMap = {
      beginner: [] as HistoryEntry[],
      intermediate: [] as HistoryEntry[],
      advanced: [] as HistoryEntry[],
    }

    for (const entry of entries) {
      difficultyMap[entry.difficulty].push(entry)
    }

    return {
      beginner: {
        count: difficultyMap.beginner.length,
        accuracy: this.calculateAverageAccuracy(difficultyMap.beginner),
      },
      intermediate: {
        count: difficultyMap.intermediate.length,
        accuracy: this.calculateAverageAccuracy(difficultyMap.intermediate),
      },
      advanced: {
        count: difficultyMap.advanced.length,
        accuracy: this.calculateAverageAccuracy(difficultyMap.advanced),
      },
    }
  }

  /**
   * Calculate daily activity for last 30 days
   */
  private static calculateDailyActivity(entries: HistoryEntry[]): Array<{
    date: string
    tasksCompleted: number
    wordsLearned: number
  }> {
    const activityMap = new Map<string, { tasks: number; words: Set<string> }>()

    // Get last 30 days
    const today = new Date()
    for (let i = 0; i < 30; i++) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = this.getDateString(date.toISOString())
      activityMap.set(dateStr, { tasks: 0, words: new Set() })
    }

    // Count entries per day
    for (const entry of entries) {
      const dateStr = this.getDateString(entry.completedAt)
      if (activityMap.has(dateStr)) {
        const dayData = activityMap.get(dateStr)!
        dayData.tasks++
        dayData.words.add(entry.word.toLowerCase())
      }
    }

    // Convert to array and sort by date
    return Array.from(activityMap.entries())
      .map(([date, data]) => ({
        date,
        tasksCompleted: data.tasks,
        wordsLearned: data.words.size,
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
  }

  /**
   * Get date string in YYYY-MM-DD format
   */
  private static getDateString(isoString: string): string {
    return isoString.split('T')[0]!
  }

  /**
   * Get empty statistics object
   */
  private static getEmptyStatistics(): LearningStatistics {
    return {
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
    }
  }
}

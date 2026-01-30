import { api } from '../../api/client'
import type {
  Topic,
  Vocabulary,
  VocabularyTask,
  TopicsListResponse,
  VocabularyListResponse,
} from '../../types'

export class ApiService {
  private static topicsCache: Topic[] | null = null
  private static topicsCacheTime: number = 0
  private static readonly CACHE_DURATION = 60 * 60 * 1000
  
  private static taskCache = new Map<string, { task: VocabularyTask; timestamp: number }>()
  private static readonly TASK_CACHE_DURATION = 5 * 60 * 1000

  static async getTopics(forceRefresh = false): Promise<Topic[]> {
    try {
      if (
        !forceRefresh &&
        this.topicsCache &&
        Date.now() - this.topicsCacheTime < this.CACHE_DURATION
      ) {
        return this.topicsCache
      }

      const response = (await api.topics.list()) as TopicsListResponse
      this.topicsCache = response.data
      this.topicsCacheTime = Date.now()

      return response.data
    } catch (error: any) {
      // Log detailed error information
      const errorMessage = error?.message || 'Unknown error'
      const errorResponse = error?.response?.data || error?.response || null
      const errorStatus = error?.response?.status || null
      
      console.error('[ApiService] Error getting topics:', {
        message: errorMessage,
        status: errorStatus,
        response: errorResponse,
        error: error,
      })
      
      // Return cached data if available
      if (this.topicsCache) {
        return this.topicsCache
      }
      throw error
    }
  }

  /**
   * Get topic by slug
   */
  static async getTopicBySlug(slug: string): Promise<Topic | null> {
    try {
      const response = await api.topics.get(slug)
      return response.data
    } catch (error: any) {
      // Log detailed error information
      const errorMessage = error?.message || 'Unknown error'
      const errorResponse = error?.response?.data || error?.response || null
      const errorStatus = error?.response?.status || null
      
      console.error('[ApiService] Error getting topic by slug:', {
        message: errorMessage,
        status: errorStatus,
        response: errorResponse,
        slug,
        error: error,
      })
      
      return null
    }
  }

  /**
   * Get vocabulary list with filters
   */
  static async getVocabulary(params?: {
    topic?: string
    difficulty?: string
    search?: string
    page?: number
    limit?: number
  }): Promise<{ vocabulary: Vocabulary[]; total: number }> {
    try {
      const response = await api.vocabulary.list(params)
      
      // Handle both direct array response and wrapped response
      let vocabulary: Vocabulary[] = []
      let total = 0
      
      if (Array.isArray(response)) {
        // Direct array response
        vocabulary = response
        total = response.length
      } else if (response && typeof response === 'object') {
        // Wrapped response with data property
        const responseData = response as VocabularyListResponse
        vocabulary = responseData.data || []
        total = responseData.meta?.total || vocabulary.length
      } else {
        console.warn('[ApiService] Unexpected vocabulary response format:', response)
        return { vocabulary: [], total: 0 }
      }

      return {
        vocabulary,
        total,
      }
    } catch (error: any) {
      // Log detailed error information
      const errorMessage = error?.message || 'Unknown error'
      const errorResponse = error?.response?.data || error?.response || null
      const errorStatus = error?.response?.status || null
      
      console.error('[ApiService] Error getting vocabulary:', {
        message: errorMessage,
        status: errorStatus,
        response: errorResponse,
        params,
        fullError: error,
      })
      
      return { vocabulary: [], total: 0 }
    }
  }

  /**
   * Get vocabulary by ID
   */
  static async getVocabularyById(id: number): Promise<Vocabulary | null> {
    try {
      const response = await api.vocabulary.get(id)
      return response.data
    } catch (error: any) {
      // Log detailed error information
      const errorMessage = error?.message || 'Unknown error'
      const errorResponse = error?.response?.data || error?.response || null
      const errorStatus = error?.response?.status || null
      
      console.error('[ApiService] Error getting vocabulary by ID:', {
        message: errorMessage,
        status: errorStatus,
        response: errorResponse,
        id,
        error: error,
      })
      
      return null
    }
  }

  /**
   * Generate a vocabulary task
   * Use API endpoint with selectedTopics from settings
   */
  static async generateTask(params: {
    topics: string[]
    difficulty?: string
    taskType?: 'text-input' | 'image-recognition'
    excludeWords?: number[]
  }): Promise<VocabularyTask | null> {
    try {
      // Check cache for recently generated tasks
      const cacheKey = JSON.stringify({
        topics: params.topics.sort(),
        difficulty: params.difficulty,
        taskType: params.taskType,
      })
      
      const cached = this.taskCache.get(cacheKey)
      if (cached && Date.now() - cached.timestamp < this.TASK_CACHE_DURATION) {
        // Check if cached task is in excludeWords
        if (params.excludeWords && params.excludeWords.includes(cached.task.wordId)) {
          // Task is excluded, continue to generate new one
        } else {
          console.log('[ApiService] Returning cached task')
          return cached.task
        }
      }
      
      // Use API endpoint to generate task with topics array
      // Convert taskType from kebab-case to snake_case for API, or use 'random' for 50/50
      const apiTaskType = params.taskType 
        ? (params.taskType === 'text-input' ? 'text_input' : 'image_recognition')
        : 'random' // Use 'random' for 50/50 distribution when undefined
      
      const response = await api.tasks.generate({
        topics: params.topics,
        difficulty: params.difficulty,
        taskType: apiTaskType,
        excludeWords: params.excludeWords || [],
      })

      // Handle both direct task response and wrapped response
      let task: VocabularyTask
      if (response && typeof response === 'object') {
        // Check if it's a wrapped response with data property
        if ('data' in response && response.data) {
          task = response.data as VocabularyTask
        } else if ('task' in response) {
          task = response.task as VocabularyTask
        } else {
          // Otherwise assume it's the task directly
          task = response as VocabularyTask
        }
      } else {
        throw new Error('Invalid task response')
      }

      // Cache the generated task
      this.taskCache.set(cacheKey, {
        task,
        timestamp: Date.now(),
      })
      
      // Clean up old cache entries to prevent memory leaks
      this.cleanupTaskCache()

      return task
    } catch (error: any) {
      // Log detailed error information with context
      const errorMessage = error?.message || 'Unknown error'
      const errorResponse = error?.response?.data || error?.response || null
      const errorStatus = error?.response?.status || null
      
      console.error('[ApiService] Error generating task:', {
        message: errorMessage,
        status: errorStatus,
        response: errorResponse,
        params,
        error: error,
        timestamp: new Date().toISOString(),
      })
      
      // Create user-friendly error message
      let userMessage = 'Unable to generate vocabulary task.'
      if (errorMessage.includes('offline') || errorMessage.includes('network')) {
        userMessage = 'You are offline. Please check your internet connection.'
      } else if (errorStatus === 404) {
        userMessage = 'No vocabulary found for selected topics. Please try different topics.'
      } else if (errorStatus === 500) {
        userMessage = 'Server error. Please try again later.'
      } else if (errorStatus === 429) {
        userMessage = 'Too many requests. Please wait a moment and try again.'
      }
      
      // Create enhanced error with user message
      const enhancedError = new Error(userMessage)
      ;(enhancedError as any).originalError = error
      ;(enhancedError as any).status = errorStatus
      
      // Re-throw error so caller can handle it (e.g., show notification)
      throw enhancedError
    }
  }

  /**
   * Validate task answer
   */
  static validateAnswer(task: VocabularyTask, answer: string): boolean {
    const normalizedAnswer = answer.trim().toLowerCase()
    const normalizedCorrect = task.correctAnswer.toLowerCase()

    if (task.caseSensitive) {
      return answer.trim() === task.correctAnswer
    }

    return normalizedAnswer === normalizedCorrect
  }

  /**
   * Get hint for task
   */
  static getHint(task: VocabularyTask, attemptNumber: number): string {
    const word = task.word

    if (attemptNumber === 1) {
      // First hint: word length
      return `The word has ${word.length} letters`
    } else if (attemptNumber === 2) {
      // Second hint: first letter
      return `The word starts with "${word[0]}"`
    } else if (attemptNumber === 3) {
      // Third hint: first and last letter
      return `The word is "${word[0]}${'_'.repeat(word.length - 2)}${word[word.length - 1]}"`
    } else {
      // Final hint: show more letters
      const revealed = Math.ceil(word.length / 2)
      let hint = ''
      for (let i = 0; i < word.length; i++) {
        if (i < revealed || i === word.length - 1) {
          hint += word[i]
        } else {
          hint += '_'
        }
      }
      return `The word is "${hint}"`
    }
  }

  /**
   * Check API health
   */
  static async checkHealth(): Promise<boolean> {
    try {
      const response = await api.health()
      return response.status === 'ok'
    } catch (error) {
      console.error('[ApiService] Health check failed:', error)
      return false
    }
  }

  /**
   * Clean up old task cache entries to prevent memory leaks
   */
  private static cleanupTaskCache(): void {
    const now = Date.now()
    for (const [key, value] of this.taskCache.entries()) {
      if (now - value.timestamp > this.TASK_CACHE_DURATION) {
        this.taskCache.delete(key)
      }
    }
    
    // Limit cache size to prevent excessive memory usage
    if (this.taskCache.size > 50) {
      // Remove oldest entries
      const entries = Array.from(this.taskCache.entries())
        .sort((a, b) => a[1].timestamp - b[1].timestamp)
      const toRemove = entries.slice(0, entries.length - 50)
      for (const [key] of toRemove) {
        this.taskCache.delete(key)
      }
    }
  }

  /**
   * Clear all caches
   */
  static clearCache(): void {
    this.topicsCache = null
    this.topicsCacheTime = 0
    this.taskCache.clear()
    console.log('[ApiService] Cache cleared')
  }
}

export default ApiService

import axios, { type AxiosInstance, type AxiosRequestConfig, AxiosError } from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'
const MAX_RETRIES = 3
const RETRY_DELAY = 1000

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  })

  client.interceptors.request.use(
    (config) => {
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  client.interceptors.response.use(
    (response) => {
      return response
    },
    async (error: AxiosError) => {
      const config = error.config as AxiosRequestConfig & { _retry?: number }

      const errorContext = {
        url: config?.url,
        method: config?.method,
        status: error.response?.status,
        message: error.message,
        retryCount: config?._retry || 0,
        timestamp: new Date().toISOString(),
      }
      
      console.error('[API Client] Request failed:', errorContext)

      if (!navigator.onLine) {
        console.warn('[API Client] Device is offline, not retrying')
        return Promise.reject(new Error('You are offline. Please check your internet connection.'))
      }

      // Don't retry if no config or max retries reached
      if (!config || (config._retry && config._retry >= MAX_RETRIES)) {
        console.error('[API Client] Max retries reached, giving up:', errorContext)
        return Promise.reject(error)
      }

      const shouldRetry =
        !error.response ||
        (error.response.status >= 500 && error.response.status < 600) ||
        error.code === 'ECONNABORTED' // Timeout errors

      if (shouldRetry) {
        config._retry = (config._retry || 0) + 1

        const baseDelay = RETRY_DELAY * Math.pow(2, config._retry - 1)
        const jitter = Math.random() * 0.3 * baseDelay // Add up to 30% jitter
        const delay = baseDelay + jitter

        console.log(`[API Client] Retrying request (attempt ${config._retry}/${MAX_RETRIES}) after ${delay.toFixed(0)}ms`)

        await new Promise((resolve) => setTimeout(resolve, delay))

        return client.request(config)
      }

      return Promise.reject(error)
    }
  )

  return client
}

const apiClient = createApiClient()

export const api = {
  health: async () => {
    const response = await apiClient.get('/health')
    return response.data
  },

  topics: {
    list: async () => {
      const response = await apiClient.get('/topics')
      return response.data
    },
    get: async (slug: string) => {
      const response = await apiClient.get(`/topics/${slug}`)
      return response.data
    },
  },

  vocabulary: {
    list: async (params?: {
      topic?: string
      difficulty?: string
      search?: string
      page?: number
      limit?: number
    }) => {
      const response = await apiClient.get('/vocabulary', { params })
      return response.data
    },
    get: async (id: number) => {
      const response = await apiClient.get(`/vocabulary/${id}`)
      return response.data
    },
  },

  tasks: {
    generate: async (params: {
      topics: string[]
      difficulty?: string
      taskType?: 'text_input' | 'image_recognition' | 'multiple_choice' | 'random'
      excludeWords?: (number | string)[]
    }) => {
      const response = await apiClient.post('/tasks/generate', params)
      return response.data
    },
    submit: async (taskId: string, answer: string) => {
      const response = await apiClient.post('/tasks/submit', {
        taskId,
        answer,
      })
      return response.data
    },
  },
}

export default apiClient

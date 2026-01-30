<template>
  <div v-if="hasError" class="error-boundary">
    <div class="error-boundary-content">
      <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
      <h2 class="error-title">Something went wrong</h2>
      <p class="error-message">{{ errorMessage }}</p>
      <div class="error-actions">
        <button class="error-btn error-btn-primary" @click="handleRetry">
          Try Again
        </button>
        <button class="error-btn error-btn-secondary" @click="handleReload">
          Reload Page
        </button>
      </div>
      <details v-if="errorDetails" class="error-details">
        <summary>Technical Details</summary>
        <pre>{{ errorDetails }}</pre>
      </details>
    </div>
  </div>
  <slot v-else />
</template>

<script setup lang="ts">
import { ref, onErrorCaptured, provide } from 'vue'

const hasError = ref(false)
const errorMessage = ref('An unexpected error occurred. Please try again.')
const errorDetails = ref<string | null>(null)

onErrorCaptured((err: Error, _instance, info) => {
  console.error('[ErrorBoundary] Error captured:', err, info)
  
  hasError.value = true
  errorMessage.value = err.message || 'An unexpected error occurred.'
  errorDetails.value = `${err.stack || err.toString()}\n\nComponent Info: ${info}`
  
  console.error('[ErrorBoundary] Error details:', {
    error: err,
    message: err.message,
    stack: err.stack,
    componentInfo: info,
    timestamp: new Date().toISOString(),
  })
  
  return false
})

provide('errorHandler', {
  setError: (message: string, details?: string) => {
    hasError.value = true
    errorMessage.value = message
    errorDetails.value = details || null
  },
  clearError: () => {
    hasError.value = false
    errorMessage.value = ''
    errorDetails.value = null
  },
})

function handleRetry() {
  hasError.value = false
  errorMessage.value = ''
  errorDetails.value = null
  window.location.reload()
}

function handleReload() {
  window.location.reload()
}
</script>

<style scoped>
.error-boundary {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 2rem;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 0.75rem;
}

.dark .error-boundary {
  background: #7f1d1d;
  border-color: #991b1b;
}

.error-boundary-content {
  text-align: center;
  max-width: 500px;
}

.error-icon {
  width: 4rem;
  height: 4rem;
  color: #ef4444;
  margin: 0 auto 1rem;
}

.error-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: #991b1b;
  margin-bottom: 0.5rem;
}

.dark .error-title {
  color: #fca5a5;
}

.error-message {
  font-size: 1rem;
  color: #7f1d1d;
  margin-bottom: 1.5rem;
}

.dark .error-message {
  color: #fecaca;
}

.error-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 1.5rem;
}

.error-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  outline: none;
}

.error-btn:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 2px;
}

.error-btn-primary {
  background: #3b82f6;
  color: white;
}

.error-btn-primary:hover {
  background: #2563eb;
}

.error-btn-secondary {
  background: #e5e7eb;
  color: #374151;
}

.dark .error-btn-secondary {
  background: #4b5563;
  color: #f9fafb;
}

.error-btn-secondary:hover {
  background: #d1d5db;
}

.dark .error-btn-secondary:hover {
  background: #6b7280;
}

.error-details {
  margin-top: 1.5rem;
  text-align: left;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1rem;
}

.dark .error-details {
  background: #374151;
  border-color: #4b5563;
}

.error-details summary {
  cursor: pointer;
  font-weight: 600;
  color: #6b7280;
  margin-bottom: 0.5rem;
}

.dark .error-details summary {
  color: #9ca3af;
}

.error-details pre {
  font-size: 0.75rem;
  color: #374151;
  white-space: pre-wrap;
  word-break: break-all;
  overflow-x: auto;
}

.dark .error-details pre {
  color: #d1d5db;
}
</style>

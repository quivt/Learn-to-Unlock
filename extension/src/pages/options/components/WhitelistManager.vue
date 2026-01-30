<template>
  <div class="whitelist-manager">
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Website Whitelist
      </h2>
      <p class="text-gray-600 dark:text-gray-300">
        Add websites to prevent vocabulary tasks from appearing. Supports wildcard patterns (e.g., *.bank.com).
      </p>
      <div class="mt-3 flex items-center gap-2">
        <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
          Whitelisted sites: 
        </span>
        <span 
          class="px-3 py-1 rounded-full text-sm font-semibold"
          :class="whitelist.length > 0 
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' 
            : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'"
        >
          {{ whitelist.length }} {{ whitelist.length === 1 ? 'site' : 'sites' }}
        </span>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <span class="ml-3 text-gray-600 dark:text-gray-300">Loading whitelist...</span>
    </div>

    <div v-else class="space-y-6">
      <div class="add-url-section">
        <label for="url-input" class="input-label">
          <span>Add Website URL or Pattern</span>
          <span class="text-sm text-gray-500 dark:text-gray-400">
            Enter a URL (e.g., example.com) or wildcard pattern (e.g., *.bank.com)
          </span>
        </label>
        <div class="input-group">
          <input
            id="url-input"
            ref="urlInputRef"
            v-model="newUrl"
            type="text"
            class="url-input"
            :class="{
              'url-input-error': validationError,
              'url-input-success': urlAddedSuccess,
            }"
            placeholder="example.com or *.bank.com"
            @keyup.enter="addUrl"
            @input="clearValidationError"
          />
          <button
            type="button"
            class="btn btn-primary"
            @click="addUrl"
            :disabled="!newUrl.trim() || saving"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Add
          </button>
        </div>
        <div v-if="validationError" class="validation-error">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{{ validationError }}</span>
        </div>
      </div>

      <div class="suggestions-section">
        <h3 class="suggestions-title">Suggested Sites</h3>
        <p class="suggestions-description">
          Click to quickly add common sites that may need uninterrupted access
        </p>
        <div class="suggestions-grid">
          <button
            v-for="suggestion in suggestedSites"
            :key="suggestion.pattern"
            class="suggestion-button"
            :class="{ 'suggestion-button-added': isInWhitelist(suggestion.pattern) }"
            :disabled="isInWhitelist(suggestion.pattern) || saving"
            @click="addSuggestedUrl(suggestion.pattern)"
          >
            <span class="suggestion-icon">{{ suggestion.icon }}</span>
            <div class="suggestion-content">
              <div class="suggestion-name">{{ suggestion.name }}</div>
              <div class="suggestion-pattern">{{ suggestion.pattern }}</div>
            </div>
            <svg
              v-if="isInWhitelist(suggestion.pattern)"
              class="w-5 h-5 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
          </button>
        </div>
      </div>

      <div class="whitelist-section">
        <div class="section-header">
          <h3 class="section-title">Current Whitelist</h3>
          <button
            v-if="whitelist.length > 0"
            type="button"
            class="btn btn-secondary btn-sm"
            @click="clearAll"
            :disabled="saving"
          >
            Clear All
          </button>
        </div>

        <div v-if="whitelist.length === 0" class="empty-state">
          <svg class="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <p class="text-gray-500 dark:text-gray-400">No whitelisted sites. Add URLs above to prevent tasks on specific websites.</p>
        </div>

        <div v-else class="whitelist-list">
          <div
            v-for="(url, index) in whitelist"
            :key="index"
            class="whitelist-item"
          >
            <div class="whitelist-item-content">
              <div class="whitelist-item-icon">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
              </div>
              <div class="whitelist-item-text">
                <div class="whitelist-item-url">{{ url }}</div>
                <div class="whitelist-item-type">
                  {{ isWildcardPattern(url) ? 'Wildcard Pattern' : 'Exact URL' }}
                </div>
              </div>
            </div>
            <button
              type="button"
              class="whitelist-item-delete"
              @click="removeUrl(index)"
              :disabled="saving"
              aria-label="Remove from whitelist"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="saveSuccess"
        class="success-message"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Whitelist saved successfully!</span>
      </div>

      <div
        v-if="saveError"
        class="error-message"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{{ saveError }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { SettingsService } from '../../../services/SettingsService'

const loading = ref(true)
const saving = ref(false)
const saveSuccess = ref(false)
const saveError = ref<string | null>(null)
const validationError = ref<string | null>(null)
const urlAddedSuccess = ref(false)
const newUrl = ref('')
const whitelist = ref<string[]>([])
const originalWhitelist = ref<string[]>([])
const urlInputRef = ref<HTMLInputElement | null>(null)

const suggestedSites = [
  {
    name: 'Banking Sites',
    pattern: '*.bank.com',
    icon: '🏦',
  },
  {
    name: 'Government Sites',
    pattern: '*.gov',
    icon: '🏛️',
  },
  {
    name: 'Google Services',
    pattern: '*.google.com',
    icon: '🔍',
  },
  {
    name: 'Microsoft Services',
    pattern: '*.microsoft.com',
    icon: '💼',
  },
  {
    name: 'Payment Services',
    pattern: '*.paypal.com',
    icon: '💳',
  },
  {
    name: 'Email Services',
    pattern: '*.gmail.com',
    icon: '📧',
  },
]

function isInWhitelist(pattern: string): boolean {
  return whitelist.value.includes(pattern)
}

function isWildcardPattern(pattern: string): boolean {
  return pattern.includes('*') || pattern.includes('?')
}

async function loadSettings() {
  try {
    loading.value = true
    const settings = await SettingsService.getSettings()
    whitelist.value = [...(settings.whitelist || [])]
    originalWhitelist.value = [...whitelist.value]
  } catch (error) {
    console.error('[WhitelistManager] Error loading settings:', error)
    saveError.value = 'Failed to load whitelist settings.'
  } finally {
    loading.value = false
  }
}

function validateUrl(url: string): { valid: boolean; error?: string } {
  if (!url.trim()) {
    return { valid: false, error: 'URL cannot be empty' }
  }

  const isWildcard = url.includes('*') || url.includes('?')
  
  if (isWildcard) {
    const wildcardPattern = /^(\*\.)?([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\*)?$/
    if (!wildcardPattern.test(url)) {
      return { valid: false, error: 'Invalid wildcard pattern. Use format like *.example.com' }
    }
  } else {
    const urlPattern = /^([a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/
    if (!urlPattern.test(url)) {
      return { valid: false, error: 'Invalid URL format. Use format like example.com' }
    }
  }

  if (whitelist.value.includes(url)) {
    return { valid: false, error: 'This URL is already in the whitelist' }
  }

  return { valid: true }
}

function clearValidationError() {
  validationError.value = null
  urlAddedSuccess.value = false
}

function addUrl() {
  if (!newUrl.value.trim()) return

  const validation = validateUrl(newUrl.value.trim())
  if (!validation.valid) {
    validationError.value = validation.error || 'Invalid URL'
    return
  }

  whitelist.value.push(newUrl.value.trim())
  newUrl.value = ''
  validationError.value = null
  urlAddedSuccess.value = true

  setTimeout(() => {
    urlAddedSuccess.value = false
  }, 2000)

  saveWhitelist()

  nextTick(() => {
    urlInputRef.value?.focus()
  })
}

function addSuggestedUrl(pattern: string) {
  if (isInWhitelist(pattern)) return

  newUrl.value = pattern
  addUrl()
}

function removeUrl(index: number) {
  whitelist.value.splice(index, 1)
  saveWhitelist()
}

function clearAll() {
  if (confirm('Are you sure you want to clear all whitelisted sites?')) {
    whitelist.value = []
    saveWhitelist()
  }
}

async function saveWhitelist() {
  try {
    saving.value = true
    saveSuccess.value = false
    saveError.value = null

    const success = await SettingsService.updateSettings({
      whitelist: whitelist.value,
    })

    if (success) {
      originalWhitelist.value = [...whitelist.value]
      saveSuccess.value = true

      setTimeout(() => {
        saveSuccess.value = false
      }, 3000)
    } else {
      saveError.value = 'Failed to save whitelist. Please try again.'
    }
  } catch (error) {
    console.error('[WhitelistManager] Error saving whitelist:', error)
    saveError.value = 'An error occurred while saving whitelist.'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.whitelist-manager {
  width: 100%;
}

.add-url-section {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
}

.dark .add-url-section {
  background: #1f2937;
  border-color: #374151;
}

.input-label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 1rem;
}

.input-label > span:first-child {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
}

.dark .input-label > span:first-child {
  color: #f9fafb;
}

.input-group {
  display: flex;
  gap: 0.75rem;
}

.url-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: all 0.2s;
  outline: none;
}

.dark .url-input {
  background: #111827;
  border-color: #374151;
  color: #f9fafb;
}

.url-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.url-input-error {
  border-color: #ef4444;
}

.url-input-error:focus {
  border-color: #dc2626;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.url-input-success {
  border-color: #22c55e;
  background: #f0fdf4;
}

.dark .url-input-success {
  background: #1a2e1a;
}

.validation-error {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.75rem;
  padding: 0.75rem 1rem;
  background: #fef2f2;
  border: 1px solid #ef4444;
  border-radius: 0.5rem;
  color: #991b1b;
}

.dark .validation-error {
  background: #2e1a1a;
  border-color: #ef4444;
  color: #fca5a5;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  outline: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.btn-secondary {
  background: white;
  color: #374151;
  border: 1px solid #e5e7eb;
}

.dark .btn-secondary {
  background: #1f2937;
  color: #d1d5db;
  border-color: #374151;
}

.btn-secondary:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #3b82f6;
  color: #3b82f6;
}

.dark .btn-secondary:hover:not(:disabled) {
  background: #374151;
}

.suggestions-section {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
}

.dark .suggestions-section {
  background: #1f2937;
  border-color: #374151;
}

.suggestions-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.5rem;
}

.dark .suggestions-title {
  color: #f9fafb;
}

.suggestions-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 1rem;
}

.dark .suggestions-description {
  color: #9ca3af;
}

.suggestions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
}

.suggestion-button {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
  text-align: left;
}

.dark .suggestion-button {
  background: #111827;
  border-color: #374151;
}

.suggestion-button:hover:not(:disabled) {
  border-color: #3b82f6;
  background: #eff6ff;
  transform: translateY(-1px);
}

.dark .suggestion-button:hover:not(:disabled) {
  background: #1e3a8a;
  border-color: #60a5fa;
}

.suggestion-button-added {
  border-color: #22c55e;
  background: #f0fdf4;
}

.dark .suggestion-button-added {
  background: #1a2e1a;
  border-color: #22c55e;
}

.suggestion-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.suggestion-icon {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.suggestion-content {
  flex: 1;
  min-width: 0;
}

.suggestion-name {
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.125rem;
}

.dark .suggestion-name {
  color: #f9fafb;
}

.suggestion-pattern {
  font-size: 0.75rem;
  color: #6b7280;
  font-family: monospace;
}

.dark .suggestion-pattern {
  color: #9ca3af;
}

.whitelist-section {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
}

.dark .whitelist-section {
  background: #1f2937;
  border-color: #374151;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
}

.dark .section-title {
  color: #f9fafb;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: #6b7280;
}

.whitelist-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.whitelist-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1rem;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  transition: all 0.2s;
}

.dark .whitelist-item {
  background: #111827;
  border-color: #374151;
}

.whitelist-item:hover {
  background: #f3f4f6;
  border-color: #3b82f6;
}

.dark .whitelist-item:hover {
  background: #374151;
}

.whitelist-item-content {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex: 1;
  min-width: 0;
}

.whitelist-item-icon {
  color: #6b7280;
  flex-shrink: 0;
}

.whitelist-item-text {
  flex: 1;
  min-width: 0;
}

.whitelist-item-url {
  font-weight: 500;
  color: #111827;
  word-break: break-all;
}

.dark .whitelist-item-url {
  color: #f9fafb;
}

.whitelist-item-type {
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.125rem;
}

.dark .whitelist-item-type {
  color: #9ca3af;
}

.whitelist-item-delete {
  padding: 0.5rem;
  background: transparent;
  border: none;
  border-radius: 0.375rem;
  color: #ef4444;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
}

.whitelist-item-delete:hover:not(:disabled) {
  background: #fef2f2;
  color: #dc2626;
}

.dark .whitelist-item-delete:hover:not(:disabled) {
  background: #2e1a1a;
}

.whitelist-item-delete:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.success-message {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: #f0fdf4;
  border: 1px solid #22c55e;
  border-radius: 0.5rem;
  color: #166534;
}

.dark .success-message {
  background: #1a2e1a;
  border-color: #22c55e;
  color: #86efac;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background: #fef2f2;
  border: 1px solid #ef4444;
  border-radius: 0.5rem;
  color: #991b1b;
}

.dark .error-message {
  background: #2e1a1a;
  border-color: #ef4444;
  color: #fca5a5;
}

@media (max-width: 640px) {
  .input-group {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }

  .suggestions-grid {
    grid-template-columns: 1fr;
  }
}
</style>

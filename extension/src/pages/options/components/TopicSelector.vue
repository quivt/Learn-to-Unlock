<template>
  <div class="topic-selector">
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Topic Selection
      </h2>
      <p class="text-gray-600 dark:text-gray-300">
        Choose vocabulary topics to learn from. Select at least one topic to continue.
      </p>
      <div class="mt-3 flex items-center gap-2">
        <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
          Selected: 
        </span>
        <span 
          class="px-3 py-1 rounded-full text-sm font-semibold"
          :class="selectedCount > 0 
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' 
            : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'"
        >
          {{ selectedCount }} {{ selectedCount === 1 ? 'topic' : 'topics' }}
        </span>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <span class="ml-3 text-gray-600 dark:text-gray-300">Loading topics...</span>
    </div>

    <div v-else-if="error" class="error-message">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{{ error }}</span>
      <button 
        @click="loadTopics" 
        class="ml-4 px-3 py-1 text-sm font-medium text-red-700 dark:text-red-400 hover:underline"
      >
        Retry
      </button>
    </div>

    <div v-else class="space-y-6">
      <div class="flex items-center justify-between">
        <div class="flex gap-2">
          <button
            type="button"
            @click="selectAll"
            class="btn btn-secondary btn-sm"
            :disabled="saving || allSelected"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            Select All
          </button>
          <button
            type="button"
            @click="clearAll"
            class="btn btn-secondary btn-sm"
            :disabled="saving || selectedCount === 0"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            Clear All
          </button>
        </div>
        <div v-if="validationError" class="text-sm text-red-600 dark:text-red-400 font-medium">
          {{ validationError }}
        </div>
      </div>

      <div class="topics-grid">
        <label
          v-for="topic in topics"
          :key="topic.id"
          class="topic-card"
          :class="{
            'topic-card-selected': isSelected(topic.slug),
            'topic-card-disabled': saving,
          }"
        >
          <input
            type="checkbox"
            :value="topic.slug"
            :checked="isSelected(topic.slug)"
            @change="toggleTopic(topic.slug)"
            class="sr-only"
            :disabled="saving"
          />
          <div class="topic-card-content">
            <div class="topic-icon">
              <span v-if="topic.icon" class="text-3xl">{{ topic.icon }}</span>
              <svg v-else class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <div class="topic-card-body">
              <div class="topic-name">{{ topic.name }}</div>
              <div v-if="topic.description" class="topic-description">
                {{ topic.description }}
              </div>
              <div class="topic-meta">
                <span 
                  class="difficulty-badge"
                  :class="`difficulty-${topic.difficulty}`"
                >
                  {{ formatDifficulty(topic.difficulty) }}
                </span>
                <span class="topic-word-count">
                  {{ getWordCount(topic) }} words
                </span>
              </div>
            </div>
            <div class="topic-checkbox-indicator">
              <svg 
                v-if="isSelected(topic.slug)"
                class="w-6 h-6 text-blue-600 dark:text-blue-400"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
            </div>
          </div>
        </label>
      </div>

      <div class="config-actions">
        <button
          type="button"
          @click="handleSave"
          class="btn btn-primary"
          :disabled="saving || !hasChanges || selectedCount === 0"
        >
          <span v-if="saving" class="flex items-center gap-2">
            <svg class="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Saving...
          </span>
          <span v-else-if="saveSuccess" class="flex items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
            </svg>
            Saved!
          </span>
          <span v-else>Save Topics</span>
        </button>
      </div>

      <div
        v-if="saveSuccess"
        class="success-message"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Topics saved successfully! Vocabulary tasks will now come from your selected topics.</span>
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
import { ref, computed, onMounted } from 'vue'
import { api } from '../../../api/client'
import { SettingsService } from '../../../services/SettingsService'
import type { Topic } from '../../../types/index'

const loading = ref(true)
const saving = ref(false)
const saveSuccess = ref(false)
const saveError = ref<string | null>(null)
const validationError = ref<string | null>(null)
const topics = ref<Topic[]>([])
const error = ref<string | null>(null)
const selectedTopics = ref<string[]>([])
const originalSelectedTopics = ref<string[]>([])

const selectedCount = computed(() => selectedTopics.value.length)

const allSelected = computed(() => {
  return topics.value.length > 0 && selectedTopics.value.length === topics.value.length
})

const hasChanges = computed(() => {
  if (selectedTopics.value.length !== originalSelectedTopics.value.length) {
    return true
  }
  return selectedTopics.value.some(
    (slug) => !originalSelectedTopics.value.includes(slug)
  ) || originalSelectedTopics.value.some(
    (slug) => !selectedTopics.value.includes(slug)
  )
})

async function loadTopics() {
  try {
    loading.value = true
    error.value = null
    const response = await api.topics.list()
    
    if (Array.isArray(response)) {
      topics.value = response
    } else if (response.data && Array.isArray(response.data)) {
      topics.value = response.data
    } else {
      throw new Error('Invalid response format from topics API')
    }

    console.log('[TopicSelector] Topics loaded:', topics.value)
  } catch (err) {
    console.error('[TopicSelector] Error loading topics:', err)
    error.value = 'Failed to load topics. Please check your connection and try again.'
  } finally {
    loading.value = false
  }
}

async function loadSettings() {
  try {
    const settings = await SettingsService.getSettings()
    selectedTopics.value = [...settings.selectedTopics]
    originalSelectedTopics.value = [...settings.selectedTopics]
    console.log('[TopicSelector] Settings loaded:', selectedTopics.value)
  } catch (err) {
    console.error('[TopicSelector] Error loading settings:', err)
    saveError.value = 'Failed to load current settings.'
  }
}

function toggleTopic(slug: string) {
  validationError.value = null
  
  const index = selectedTopics.value.indexOf(slug)
  if (index > -1) {
    selectedTopics.value.splice(index, 1)
  } else {
    selectedTopics.value.push(slug)
  }
  
  validateSelection()
}

function selectAll() {
  validationError.value = null
  selectedTopics.value = topics.value.map((topic) => topic.slug)
  validateSelection()
}

function clearAll() {
  validationError.value = null
  selectedTopics.value = []
  validateSelection()
}

function validateSelection() {
  if (selectedTopics.value.length === 0) {
    validationError.value = 'Please select at least one topic to continue.'
    return false
  }
  validationError.value = null
  return true
}

function isSelected(slug: string): boolean {
  return selectedTopics.value.includes(slug)
}

function formatDifficulty(difficulty: string): string {
  return difficulty.charAt(0).toUpperCase() + difficulty.slice(1)
}

function getWordCount(topic: Topic): number {
  return topic.vocabularyCount || topic.wordCount || 0
}

async function handleSave() {
  if (!validateSelection()) {
    return
  }

  if (!hasChanges.value || saving.value) return

  try {
    saving.value = true
    saveSuccess.value = false
    saveError.value = null
    validationError.value = null

    const success = await SettingsService.updateSettings({
      selectedTopics: selectedTopics.value,
    })

    if (success) {
      originalSelectedTopics.value = [...selectedTopics.value]
      saveSuccess.value = true

      setTimeout(() => {
        saveSuccess.value = false
      }, 3000)
    } else {
      saveError.value = 'Failed to save topics. Please try again.'
    }
  } catch (err) {
    console.error('[TopicSelector] Error saving topics:', err)
    saveError.value = 'An error occurred while saving topics.'
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadTopics(), loadSettings()])
})
</script>

<style scoped>
.topic-selector {
  width: 100%;
}

.topics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1rem;
}

.topic-card {
  display: block;
  position: relative;
  background: white;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.25rem;
  cursor: pointer;
  transition: all 0.2s;
}

.dark .topic-card {
  background: #1f2937;
  border-color: #374151;
}

.topic-card:hover:not(.topic-card-disabled) {
  border-color: #3b82f6;
  background: #f0f9ff;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
}

.dark .topic-card:hover:not(.topic-card-disabled) {
  background: #1e3a8a;
  border-color: #60a5fa;
}

.topic-card-selected {
  border-color: #3b82f6;
  background: #eff6ff;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.dark .topic-card-selected {
  background: #1e3a8a;
  border-color: #60a5fa;
}

.topic-card-disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.topic-card-content {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.topic-icon {
  flex-shrink: 0;
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  border-radius: 0.5rem;
}

.dark .topic-icon {
  background: #374151;
}

.topic-card-body {
  flex: 1;
  min-width: 0;
}

.topic-name {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.25rem;
}

.dark .topic-name {
  color: #f9fafb;
}

.topic-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.5rem;
  line-height: 1.4;
}

.dark .topic-description {
  color: #9ca3af;
}

.topic-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.difficulty-badge {
  display: inline-block;
  padding: 0.25rem 0.625rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.difficulty-beginner {
  background: #dcfce7;
  color: #166534;
}

.dark .difficulty-beginner {
  background: #1a2e1a;
  color: #86efac;
}

.difficulty-intermediate {
  background: #fef3c7;
  color: #92400e;
}

.dark .difficulty-intermediate {
  background: #2e241a;
  color: #fcd34d;
}

.difficulty-advanced {
  background: #fee2e2;
  color: #991b1b;
}

.dark .difficulty-advanced {
  background: #2e1a1a;
  color: #fca5a5;
}

.topic-word-count {
  font-size: 0.75rem;
  color: #6b7280;
}

.dark .topic-word-count {
  color: #9ca3af;
}

.topic-checkbox-indicator {
  flex-shrink: 0;
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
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

.config-actions {
  display: flex;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.dark .config-actions {
  border-top-color: #374151;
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
  .topics-grid {
    grid-template-columns: 1fr;
  }

  .config-actions {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>

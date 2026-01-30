<template>
  <div class="trigger-config">
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Trigger Settings
      </h2>
      <p class="text-gray-600 dark:text-gray-300">
        Configure when vocabulary tasks appear while browsing.
      </p>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <form v-else @submit.prevent="handleSave" class="space-y-6">
      <div class="config-section">
        <label class="config-label">
          <span>Trigger Mode</span>
          <span class="text-sm text-gray-500 dark:text-gray-400">
            Choose when vocabulary tasks appear
          </span>
        </label>
        <div class="mode-selector">
          <label
            v-for="mode in triggerModes"
            :key="mode.value"
            class="mode-option"
            :class="{
              'mode-option-active': localSettings.triggerMode === mode.value,
            }"
          >
            <input
              type="radio"
              :value="mode.value"
              v-model="localSettings.triggerMode"
              class="sr-only"
            />
            <div class="mode-icon">{{ mode.icon }}</div>
            <div class="mode-content">
              <div class="mode-title">{{ mode.label }}</div>
              <div class="mode-description">{{ mode.description }}</div>
            </div>
          </label>
        </div>
      </div>

      <div
        v-if="localSettings.triggerMode === 'time' || localSettings.triggerMode === 'both'"
        class="config-section"
      >
        <label class="config-label">
          <span>Time Interval</span>
          <span class="text-sm text-gray-500 dark:text-gray-400">
            Minutes between vocabulary tasks
          </span>
        </label>
        <div class="slider-container">
          <div class="slider-options">
            <button
              v-for="interval in timeIntervals"
              :key="interval"
              type="button"
              class="slider-option"
              :class="{
                'slider-option-active': localSettings.triggerInterval === interval,
              }"
              @click="localSettings.triggerInterval = interval"
            >
              {{ interval }} min
            </button>
          </div>
          <div class="slider-visual">
            <input
              type="range"
              :min="0"
              :max="30"
              :step="5"
              v-model.number="localSettings.triggerInterval"
              class="slider-input"
              :class="{
                'slider-input-active': localSettings.triggerMode === 'time' || localSettings.triggerMode === 'both',
              }"
            />
            <div class="slider-labels">
              <span>0 min</span>
              <span>30 min</span>
            </div>
          </div>
          <div class="slider-feedback">
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
              Current: <strong>{{ localSettings.triggerInterval }} minutes</strong>
            </span>
          </div>
        </div>
      </div>

      <div
        v-if="localSettings.triggerMode === 'pageCount' || localSettings.triggerMode === 'both'"
        class="config-section"
      >
        <label class="config-label">
          <span>Page Count</span>
          <span class="text-sm text-gray-500 dark:text-gray-400">
            Number of pages before showing a task
          </span>
        </label>
        <div class="slider-container">
          <div class="slider-options">
            <button
              v-for="count in pageCounts"
              :key="count"
              type="button"
              class="slider-option"
              :class="{
                'slider-option-active': localSettings.triggerPageCount === count,
              }"
              @click="localSettings.triggerPageCount = count"
            >
              {{ count }} pages
            </button>
          </div>
          <div class="slider-visual">
            <input
              type="range"
              :min="5"
              :max="20"
              :step="5"
              v-model.number="localSettings.triggerPageCount"
              class="slider-input"
              :class="{
                'slider-input-active': localSettings.triggerMode === 'pageCount' || localSettings.triggerMode === 'both',
              }"
            />
            <div class="slider-labels">
              <span>5 pages</span>
              <span>20 pages</span>
            </div>
          </div>
          <div class="slider-feedback">
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
              Current: <strong>{{ localSettings.triggerPageCount }} pages</strong>
            </span>
          </div>
        </div>
      </div>

      <div class="config-actions">
        <button
          type="submit"
          class="btn btn-primary"
          :disabled="saving || !hasChanges"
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
          <span v-else>Save Settings</span>
        </button>
        <button
          type="button"
          class="btn btn-secondary"
          @click="handleReset"
          :disabled="saving"
        >
          Reset to Defaults
        </button>
      </div>

      <div
        v-if="saveSuccess"
        class="success-message"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Settings saved successfully! Changes will take effect immediately.</span>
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
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { SettingsService } from '../../../services/SettingsService'
import type { ExtensionSettings } from '../../../types/settings'

const loading = ref(true)
const saving = ref(false)
const saveSuccess = ref(false)
const saveError = ref<string | null>(null)
const originalSettings = ref<ExtensionSettings | null>(null)

const localSettings = reactive<Partial<ExtensionSettings>>({
  triggerMode: 'time',
  triggerInterval: 15,
  triggerPageCount: 10,
})

const triggerModes = [
  {
    value: 'time' as const,
    label: 'Time-based',
    description: 'Show tasks after a set time interval',
    icon: '⏰',
  },
  {
    value: 'pageCount' as const,
    label: 'Page Count',
    description: 'Show tasks after visiting a number of pages',
    icon: '📄',
  },
  {
    value: 'both' as const,
    label: 'Both',
    description: 'Show tasks when either condition is met',
    icon: '🔄',
  },
]

const timeIntervals = [1, 5, 10, 15, 30]

const pageCounts = [5, 10, 20]

const hasChanges = computed(() => {
  if (!originalSettings.value) return false
  return (
    localSettings.triggerMode !== originalSettings.value.triggerMode ||
    localSettings.triggerInterval !== originalSettings.value.triggerInterval ||
    localSettings.triggerPageCount !== originalSettings.value.triggerPageCount
  )
})

async function loadSettings() {
  try {
    loading.value = true
    const settings = await SettingsService.getSettings()
    originalSettings.value = settings

    localSettings.triggerMode = settings.triggerMode
    localSettings.triggerInterval = settings.triggerInterval
    localSettings.triggerPageCount = settings.triggerPageCount

    console.log('[TriggerConfig] Settings loaded:', settings)
  } catch (error) {
    console.error('[TriggerConfig] Error loading settings:', error)
    saveError.value = 'Failed to load settings. Please refresh the page.'
  } finally {
    loading.value = false
  }
}

async function handleSave() {
  if (!hasChanges.value || saving.value) return

  try {
    saving.value = true
    saveSuccess.value = false
    saveError.value = null

    const success = await SettingsService.updateSettings({
      triggerMode: localSettings.triggerMode,
      triggerInterval: localSettings.triggerInterval,
      triggerPageCount: localSettings.triggerPageCount,
    })

    if (success) {
      await loadSettings()
      saveSuccess.value = true

      setTimeout(() => {
        saveSuccess.value = false
      }, 3000)
    } else {
      saveError.value = 'Failed to save settings. Please try again.'
    }
  } catch (error) {
    console.error('[TriggerConfig] Error saving settings:', error)
    saveError.value = 'An error occurred while saving settings.'
  } finally {
    saving.value = false
  }
}

async function handleReset() {
  if (saving.value) return

  try {
    saving.value = true
    saveError.value = null

    localSettings.triggerMode = 'time'
    localSettings.triggerInterval = 15
    localSettings.triggerPageCount = 10

    await SettingsService.updateSettings({
      triggerMode: localSettings.triggerMode,
      triggerInterval: localSettings.triggerInterval,
      triggerPageCount: localSettings.triggerPageCount,
    })

    await loadSettings()
    saveSuccess.value = true

    setTimeout(() => {
      saveSuccess.value = false
    }, 3000)
  } catch (error) {
    console.error('[TriggerConfig] Error resetting settings:', error)
    saveError.value = 'Failed to reset settings.'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.trigger-config {
  width: 100%;
}

.config-section {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
}

.dark .config-section {
  background: #1f2937;
  border-color: #374151;
}

.config-label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  margin-bottom: 1.5rem;
}

.config-label > span:first-child {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
}

.dark .config-label > span:first-child {
  color: #f9fafb;
}

.mode-selector {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.mode-option {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
}

.dark .mode-option {
  background: #111827;
  border-color: #374151;
}

.mode-option:hover {
  border-color: #3b82f6;
  background: #eff6ff;
}

.dark .mode-option:hover {
  background: #1e3a8a;
  border-color: #60a5fa;
}

.mode-option-active {
  border-color: #3b82f6;
  background: #eff6ff;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.dark .mode-option-active {
  background: #1e3a8a;
  border-color: #60a5fa;
}

.mode-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.mode-content {
  flex: 1;
}

.mode-title {
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.25rem;
}

.dark .mode-title {
  color: #f9fafb;
}

.mode-description {
  font-size: 0.875rem;
  color: #6b7280;
}

.dark .mode-description {
  color: #9ca3af;
}

.slider-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.slider-options {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.slider-option {
  padding: 0.625rem 1.25rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  background: white;
  color: #374151;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.dark .slider-option {
  background: #111827;
  border-color: #374151;
  color: #d1d5db;
}

.slider-option:hover {
  border-color: #3b82f6;
  color: #ffffff;
}

.slider-option-active {
  border-color: #3b82f6;
  background: #3b82f6;
  color: white;
}

.slider-visual {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.slider-input {
  width: 100%;
  height: 8px;
  border-radius: 9999px;
  background: #e5e7eb;
  outline: none;
  -webkit-appearance: none;
  appearance: none;
  transition: all 0.2s;
}

.dark .slider-input {
  background: #374151;
}

.slider-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #9ca3af;
  cursor: pointer;
  transition: all 0.2s;
}

.slider-input::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #9ca3af;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.slider-input-active::-webkit-slider-thumb {
  background: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
}

.slider-input-active::-moz-range-thumb {
  background: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
}

.slider-input-active::-webkit-slider-thumb:hover {
  background: #2563eb;
  transform: scale(1.1);
}

.slider-input-active::-moz-range-thumb:hover {
  background: #2563eb;
  transform: scale(1.1);
}

.slider-labels {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: #6b7280;
}

.dark .slider-labels {
  color: #9ca3af;
}

.slider-feedback {
  padding-top: 0.5rem;
  border-top: 1px solid #e5e7eb;
}

.dark .slider-feedback {
  border-top-color: #374151;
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
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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
  .mode-selector {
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

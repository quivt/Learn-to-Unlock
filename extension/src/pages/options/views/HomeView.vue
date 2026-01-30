<template>
  <div class="home-view">
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">Overview</h2>
      <p class="text-gray-600 dark:text-gray-300">
        Welcome to Learn to Unlock settings. Use the navigation menu to configure your learning experience.
      </p>
    </div>

    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
      <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">
        Description Language
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-300 mb-4">
        Choose which language(s) to display for vocabulary definitions.
      </p>
      <DescriptionLanguageSelector />
    </div>

    <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 class="text-xl font-bold text-gray-900 dark:text-white mb-2">
        Task Type Preference
      </h3>
      <p class="text-sm text-gray-600 dark:text-gray-300 mb-6">
        Choose what types of vocabulary tasks you want to see.
      </p>

      <div v-if="loading" class="flex justify-center items-center py-8">
        <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </div>

      <div v-else class="space-y-4">
        <div class="preference-options">
          <label
            v-for="option in taskTypeOptions"
            :key="option.value"
            class="preference-option"
            :class="{
              'preference-option-active': localSettings.taskTypePreference === option.value,
            }"
          >
            <input
              type="radio"
              :value="option.value"
              v-model="localSettings.taskTypePreference"
              class="sr-only"
              @change="handlePreferenceChange"
            />
            <div class="preference-icon">{{ option.icon }}</div>
            <div class="preference-content">
              <div class="preference-title">{{ option.label }}</div>
              <div class="preference-description">{{ option.description }}</div>
            </div>
          </label>
        </div>

        <div v-if="saveSuccess" class="success-message">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
          <span>Task type preference saved!</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { SettingsService } from '../../../services/SettingsService'
import type { ExtensionSettings } from '../../../types/settings'
import DescriptionLanguageSelector from '../components/DescriptionLanguageSelector.vue'

const loading = ref(true)
const saving = ref(false)
const saveSuccess = ref(false)
const originalSettings = ref<ExtensionSettings | null>(null)

const localSettings = reactive<Partial<ExtensionSettings>>({
  taskTypePreference: 'mixed',
})

const taskTypeOptions = [
  {
    value: 'all-text' as const,
    label: 'Text Input Only',
    description: 'Show only text-based vocabulary tasks',
    icon: '✍️',
  },
  {
    value: 'all-image' as const,
    label: 'Image Recognition Only',
    description: 'Show only image-based vocabulary tasks',
    icon: '🖼️',
  },
  {
    value: 'mixed' as const,
    label: 'Mixed (Recommended)',
    description: 'Show both text and image tasks randomly (50/50)',
    icon: '🎲',
  },
]

async function loadSettings() {
  try {
    loading.value = true
    const settings = await SettingsService.getSettings()
    originalSettings.value = settings
    localSettings.taskTypePreference = settings.taskTypePreference || 'mixed'
  } catch (error) {
    console.error('[HomeView] Error loading settings:', error)
  } finally {
    loading.value = false
  }
}

async function handlePreferenceChange() {
  if (!originalSettings.value) return

  try {
    saving.value = true
    saveSuccess.value = false

    const success = await SettingsService.updateSettings({
      taskTypePreference: localSettings.taskTypePreference,
    })

    if (success) {
      await loadSettings()
      saveSuccess.value = true
      setTimeout(() => {
        saveSuccess.value = false
      }, 3000)
    }
  } catch (error) {
    console.error('[HomeView] Error saving task type preference:', error)
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.home-view {
  width: 100%;
}

.preference-options {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.preference-option {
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

.dark .preference-option {
  background: #1f2937;
  border-color: #374151;
}

.preference-option:hover {
  border-color: #3b82f6;
  background: #f0f9ff;
}

.dark .preference-option:hover {
  background: #1e3a8a;
  border-color: #60a5fa;
}

.preference-option-active {
  border-color: #3b82f6;
  background: #eff6ff;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.dark .preference-option-active {
  background: #1e3a8a;
  border-color: #60a5fa;
}

.preference-icon {
  font-size: 2rem;
  flex-shrink: 0;
}

.preference-content {
  flex: 1;
}

.preference-title {
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.25rem;
}

.dark .preference-title {
  color: #f9fafb;
}

.preference-description {
  font-size: 0.875rem;
  color: #6b7280;
}

.dark .preference-description {
  color: #9ca3af;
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
</style>

<style scoped>
.home-view {
  width: 100%;
}
</style>

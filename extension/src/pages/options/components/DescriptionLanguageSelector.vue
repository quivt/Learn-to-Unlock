<template>
  <div class="description-language-selector">
    <label class="selector-label" :aria-label="`Description language: ${languageLabel}`">
      <div class="selector-content">
        <svg
          class="selector-icon"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129"
          />
        </svg>
        <span class="selector-text">{{ languageLabel }}</span>
      </div>
      <select
        v-model="localPreference"
        @change="handlePreferenceChange"
        class="selector-select"
        :aria-label="`Select description language preference`"
      >
        <option value="en">English</option>
        <option value="vi">Vietnamese</option>
        <option value="both">Both</option>
      </select>
    </label>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { SettingsService } from '../../../services/SettingsService'
import type { ExtensionSettings } from '../../../types/settings'

const preference = ref<'en' | 'vi' | 'both'>('en')

const localPreference = computed({
  get: () => preference.value,
  set: (value) => {
    preference.value = value
  },
})

const languageLabel = computed(() => {
  const labels: Record<'en' | 'vi' | 'both', string> = {
    en: 'English',
    vi: 'Vietnamese',
    both: 'Both',
  }
  return labels[preference.value]
})

async function loadPreference() {
  try {
    const settings = await SettingsService.getSettings()
    preference.value = settings.descriptionLanguage || 'en'
  } catch (error) {
    console.error('[DescriptionLanguageSelector] Error loading preference:', error)
  }
}

async function handlePreferenceChange() {
  try {
    await SettingsService.updateSettings({
      descriptionLanguage: localPreference.value,
    })
  } catch (error) {
    console.error('[DescriptionLanguageSelector] Error setting preference:', error)
  }
}

SettingsService.onSettingsChanged(async (settings: ExtensionSettings) => {
  if (settings.descriptionLanguage !== undefined) {
    await loadPreference()
  }
})

onMounted(() => {
  loadPreference()
})
</script>

<style scoped>
.description-language-selector {
  display: flex;
  align-items: center;
}

.selector-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.selector-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.selector-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: #6b7280;
  transition: color 0.2s;
}

.dark .selector-icon {
  color: #9ca3af;
}

.selector-text {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  white-space: nowrap;
}

.dark .selector-text {
  color: #9ca3af;
}

.selector-select {
  padding: 0.375rem 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  background: white;
  color: #111827;
  font-size: 0.875rem;
  cursor: pointer;
  outline: none;
  transition: all 0.2s;
}

.dark .selector-select {
  background: #374151;
  border-color: #4b5563;
  color: #f9fafb;
}

.selector-select:hover {
  border-color: #3b82f6;
}

.selector-select:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}
</style>

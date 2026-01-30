<template>
  <div class="dark-mode-toggle">
    <label class="toggle-label" :aria-label="`Dark mode: ${darkModeLabel}`">
      <div class="toggle-content">
        <svg
          v-if="isDark"
          class="toggle-icon"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
          />
        </svg>
        <svg
          v-else
          class="toggle-icon"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
          />
        </svg>
        <span class="toggle-text">{{ darkModeLabel }}</span>
      </div>
      <select
        v-model="localPreference"
        @change="handlePreferenceChange"
        class="toggle-select"
        :aria-label="`Select dark mode preference`"
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { DarkModeService } from '../../../services/DarkModeService'
import { SettingsService } from '../../../services/SettingsService'

const preference = ref<'system' | 'light' | 'dark'>('system')
const isDark = ref(false)

const localPreference = computed({
  get: () => preference.value,
  set: (value) => {
    preference.value = value
  },
})

const darkModeLabel = computed(() => {
  if (preference.value === 'system') {
    return `System (${isDark.value ? 'Dark' : 'Light'})`
  }
  return preference.value === 'dark' ? 'Dark' : 'Light'
})

async function loadPreference() {
  try {
    const currentPreference = await DarkModeService.getDarkModePreference()
    if (currentPreference === 'system') {
      preference.value = 'system'
    } else if (currentPreference === true) {
      preference.value = 'dark'
    } else {
      preference.value = 'light'
    }
    
    isDark.value = await DarkModeService.isDarkMode()
  } catch (error) {
    console.error('[DarkModeToggle] Error loading preference:', error)
  }
}

async function handlePreferenceChange() {
  try {
    let newPreference: boolean | 'system'
    if (localPreference.value === 'system') {
      newPreference = 'system'
    } else if (localPreference.value === 'dark') {
      newPreference = true
    } else {
      newPreference = false
    }
    
    await DarkModeService.setDarkMode(newPreference)
    isDark.value = await DarkModeService.isDarkMode()
  } catch (error) {
    console.error('[DarkModeToggle] Error setting preference:', error)
  }
}

// Watch for settings changes
SettingsService.onSettingsChanged(async (settings) => {
  if (settings.darkMode !== undefined) {
    await loadPreference()
  }
})

onMounted(() => {
  loadPreference()
  
  // Listen for system preference changes
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleSystemChange = async () => {
      if (preference.value === 'system') {
        isDark.value = await DarkModeService.isDarkMode()
      }
    }
    mediaQuery.addEventListener('change', handleSystemChange)
  }
})
</script>

<style scoped>
.dark-mode-toggle {
  display: flex;
  align-items: center;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.toggle-content {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.toggle-icon {
  width: 1.25rem;
  height: 1.25rem;
  color: #6b7280;
  transition: color 0.2s;
}

.dark .toggle-icon {
  color: #9ca3af;
}

.toggle-text {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  white-space: nowrap;
}

.dark .toggle-text {
  color: #9ca3af;
}

.toggle-select {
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

.dark .toggle-select {
  background: #374151;
  border-color: #4b5563;
  color: #f9fafb;
}

.toggle-select:hover {
  border-color: #3b82f6;
}

.toggle-select:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}
</style>

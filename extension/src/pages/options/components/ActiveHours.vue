<template>
  <div class="active-hours">
    <div class="mb-6">
      <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Active Hours
      </h2>
      <p class="text-gray-600 dark:text-gray-300">
        Configure specific hours when vocabulary tasks should appear. Tasks will only show during active hours.
      </p>
    </div>

    <div v-if="loading" class="flex justify-center items-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <span class="ml-3 text-gray-600 dark:text-gray-300">Loading settings...</span>
    </div>

    <div v-else class="space-y-6">
      <div class="config-section">
        <div class="toggle-group">
          <div class="toggle-content">
            <label class="toggle-label">
              <span class="toggle-title">Enable Active Hours</span>
              <span class="toggle-description">
                Restrict vocabulary tasks to specific hours of the day
              </span>
            </label>
          </div>
          <label class="toggle-switch">
            <input
              type="checkbox"
              v-model="localSettings.activeHoursEnabled"
              @change="handleToggleChange"
              class="sr-only"
            />
            <span class="toggle-slider" :class="{ 'toggle-slider-active': localSettings.activeHoursEnabled }"></span>
          </label>
        </div>
      </div>

      <div v-if="localSettings.activeHoursEnabled" class="space-y-6">
        <div class="config-section">
          <label for="start-time" class="config-label">
            <span>Start Time</span>
            <span class="text-sm text-gray-500 dark:text-gray-400">
              When vocabulary tasks should start appearing (24-hour format)
            </span>
          </label>
          <div class="time-picker-group">
            <input
              id="start-time"
              type="time"
              v-model="localSettings.activeHoursStart"
              class="time-input"
              @change="handleTimeChange"
              :disabled="saving"
            />
            <div class="time-display">
              {{ formatTime(localSettings.activeHoursStart || '09:00') }}
            </div>
          </div>
        </div>

        <div class="config-section">
          <label for="end-time" class="config-label">
            <span>End Time</span>
            <span class="text-sm text-gray-500 dark:text-gray-400">
              When vocabulary tasks should stop appearing (24-hour format)
            </span>
          </label>
          <div class="time-picker-group">
            <input
              id="end-time"
              type="time"
              v-model="localSettings.activeHoursEnd"
              class="time-input"
              @change="handleTimeChange"
              :disabled="saving"
            />
            <div class="time-display">
              {{ formatTime(localSettings.activeHoursEnd || '17:00') }}
            </div>
          </div>
        </div>

        <div class="config-section">
          <label class="config-label">
            <span>Schedule Timeline</span>
            <span class="text-sm text-gray-500 dark:text-gray-400">
              Visual representation of when tasks will appear
            </span>
          </label>
          <div class="timeline-container">
            <div class="timeline">
              <div
                v-for="hour in timelineHours"
                :key="hour.value"
                class="timeline-hour"
                :class="{
                  'timeline-hour-active': isHourActive(hour.value),
                  'timeline-hour-current': hour.isCurrent,
                }"
                :title="`${hour.label}: ${isHourActive(hour.value) ? 'Active' : 'Inactive'}`"
              >
                <div class="timeline-hour-label">{{ hour.label }}</div>
                <div class="timeline-hour-bar"></div>
              </div>
            </div>
            <div class="timeline-legend">
              <div class="legend-item">
                <div class="legend-color legend-color-active"></div>
                <span>Active (tasks will appear)</span>
              </div>
              <div class="legend-item">
                <div class="legend-color legend-color-inactive"></div>
                <span>Inactive (tasks hidden)</span>
              </div>
              <div class="legend-item">
                <div class="legend-color legend-color-current"></div>
                <span>Current time</span>
              </div>
            </div>
          </div>
        </div>

        <div class="status-section">
          <div class="status-card" :class="{ 'status-card-active': isCurrentlyActive }">
            <div class="status-icon">
              <svg v-if="isCurrentlyActive" class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div class="status-content">
              <div class="status-title">
                {{ isCurrentlyActive ? 'Tasks are Active' : 'Tasks are Inactive' }}
              </div>
              <div class="status-description">
                {{ currentStatusMessage }}
              </div>
            </div>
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
        <span>Active hours saved successfully!</span>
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
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { SettingsService } from '../../../services/SettingsService'
import type { ExtensionSettings } from '../../../types/settings'

const loading = ref(true)
const saving = ref(false)
const saveSuccess = ref(false)
const saveError = ref<string | null>(null)
const localSettings = ref<Partial<ExtensionSettings>>({
  activeHoursEnabled: false,
  activeHoursStart: '09:00',
  activeHoursEnd: '17:00',
})
const currentTime = ref(new Date())
let timeUpdateInterval: number | null = null

/**
 * Format time from HH:MM to 12-hour format with AM/PM
 */
function formatTime(time24: string): string {
  if (!time24) return ''
  const parts = time24.split(':')
  if (parts.length !== 2) return time24
  const hours = Number(parts[0])
  const minutes = Number(parts[1])
  if (isNaN(hours) || isNaN(minutes)) return time24
  const period = hours >= 12 ? 'PM' : 'AM'
  const hours12 = hours % 12 || 12
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`
}

/**
 * Convert time string (HH:MM) to minutes since midnight
 */
function timeToMinutes(time: string): number {
  if (!time) return 0
  const parts = time.split(':')
  if (parts.length !== 2) return 0
  const hours = Number(parts[0])
  const minutes = Number(parts[1])
  if (isNaN(hours) || isNaN(minutes)) return 0
  return hours * 60 + minutes
}

/**
 * Check if a specific hour (0-23) is within active hours
 */
function isHourActive(hour: number): boolean {
  if (!localSettings.value.activeHoursEnabled) return false
  
  const startMinutes = timeToMinutes(localSettings.value.activeHoursStart || '09:00')
  const endMinutes = timeToMinutes(localSettings.value.activeHoursEnd || '17:00')
  const hourMinutes = hour * 60

  // Handle case where end time is next day (e.g., 22:00 to 06:00)
  if (endMinutes < startMinutes) {
    return hourMinutes >= startMinutes || hourMinutes < endMinutes
  }

  return hourMinutes >= startMinutes && hourMinutes < endMinutes
}

/**
 * Check if currently within active hours
 */
const isCurrentlyActive = computed(() => {
  if (!localSettings.value.activeHoursEnabled) return true

  const now = currentTime.value
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const startMinutes = timeToMinutes(localSettings.value.activeHoursStart || '09:00')
  const endMinutes = timeToMinutes(localSettings.value.activeHoursEnd || '17:00')

  // Handle case where end time is next day
  if (endMinutes < startMinutes) {
    return currentMinutes >= startMinutes || currentMinutes < endMinutes
  }

  return currentMinutes >= startMinutes && currentMinutes < endMinutes
})

/**
 * Current status message
 */
const currentStatusMessage = computed(() => {
  if (!localSettings.value.activeHoursEnabled) {
    return 'Active hours are disabled. Tasks can appear at any time.'
  }

  const now = currentTime.value
  const currentTimeStr = formatTime(`${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`)
  const startTimeStr = formatTime(localSettings.value.activeHoursStart || '09:00')
  const endTimeStr = formatTime(localSettings.value.activeHoursEnd || '17:00')

  if (isCurrentlyActive.value) {
    return `Current time: ${currentTimeStr}. Active until ${endTimeStr}.`
  } else {
    const startMinutes = timeToMinutes(localSettings.value.activeHoursStart || '09:00')
    const endMinutes = timeToMinutes(localSettings.value.activeHoursEnd || '17:00')
    const currentMinutes = now.getHours() * 60 + now.getMinutes()

    if (endMinutes < startMinutes) {
      // End time is next day
      if (currentMinutes >= endMinutes && currentMinutes < startMinutes) {
        return `Current time: ${currentTimeStr}. Will activate at ${startTimeStr}.`
      }
    } else {
      if (currentMinutes < startMinutes) {
        return `Current time: ${currentTimeStr}. Will activate at ${startTimeStr}.`
      } else {
        return `Current time: ${currentTimeStr}. Will activate tomorrow at ${startTimeStr}.`
      }
    }

    return `Current time: ${currentTimeStr}. Active hours: ${startTimeStr} - ${endTimeStr}.`
  }
})

/**
 * Generate timeline hours (0-23)
 */
const timelineHours = computed(() => {
  const now = currentTime.value
  const currentHour = now.getHours()

  return Array.from({ length: 24 }, (_, i) => ({
    value: i,
    label: i === 0 ? '12 AM' : i < 12 ? `${i} AM` : i === 12 ? '12 PM' : `${i - 12} PM`,
    isCurrent: i === currentHour,
  }))
})

/**
 * Load current settings
 */
async function loadSettings() {
  try {
    loading.value = true
    const settings = await SettingsService.getSettings()
    localSettings.value = {
      activeHoursEnabled: settings.activeHoursEnabled ?? false,
      activeHoursStart: settings.activeHoursStart ?? '09:00',
      activeHoursEnd: settings.activeHoursEnd ?? '17:00',
    }
  } catch (error) {
    console.error('[ActiveHours] Error loading settings:', error)
    saveError.value = 'Failed to load active hours settings.'
  } finally {
    loading.value = false
  }
}

/**
 * Handle toggle change
 */
function handleToggleChange() {
  if (localSettings.value.activeHoursEnabled) {
    // Auto-save when enabled
    saveSettings()
  } else {
    // Auto-save when disabled
    saveSettings()
  }
}

/**
 * Handle time change
 */
function handleTimeChange() {
  // Validate that end time is after start time (unless it wraps around)
  const startTime = localSettings.value.activeHoursStart || '09:00'
  const endTime = localSettings.value.activeHoursEnd || '17:00'
  const startMinutes = timeToMinutes(startTime)
  const endMinutes = timeToMinutes(endTime)

  // Allow wrapping (e.g., 22:00 to 06:00), but if they're the same, adjust
  if (startMinutes === endMinutes && endMinutes > 0) {
    const parts = endTime.split(':')
    if (parts.length === 2) {
      const hours = Number(parts[0])
      const minutes = Number(parts[1])
      if (!isNaN(hours) && !isNaN(minutes)) {
        const newEndMinutes = (minutes + 1) % 60
        const newEndHours = newEndMinutes === 0 ? (hours + 1) % 24 : hours
        localSettings.value.activeHoursEnd = `${newEndHours.toString().padStart(2, '0')}:${newEndMinutes.toString().padStart(2, '0')}`
      }
    }
  }

  // Auto-save on change
  saveSettings()
}

/**
 * Save active hours settings to chrome.storage.sync
 */
async function saveSettings() {
  try {
    saving.value = true
    saveSuccess.value = false
    saveError.value = null

    const success = await SettingsService.updateSettings({
      activeHoursEnabled: localSettings.value.activeHoursEnabled,
      activeHoursStart: localSettings.value.activeHoursStart,
      activeHoursEnd: localSettings.value.activeHoursEnd,
    })

    if (success) {
      saveSuccess.value = true
      setTimeout(() => {
        saveSuccess.value = false
      }, 3000)
    } else {
      saveError.value = 'Failed to save active hours. Please try again.'
    }
  } catch (error) {
    console.error('[ActiveHours] Error saving settings:', error)
    saveError.value = 'An error occurred while saving active hours.'
  } finally {
    saving.value = false
  }
}

/**
 * Update current time every minute
 */
function updateCurrentTime() {
  currentTime.value = new Date()
}

onMounted(() => {
  loadSettings()
  updateCurrentTime()
  timeUpdateInterval = window.setInterval(updateCurrentTime, 60000)
})

onUnmounted(() => {
  if (timeUpdateInterval !== null) {
    clearInterval(timeUpdateInterval)
  }
})
</script>

<style scoped>
.active-hours {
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
  margin-bottom: 1rem;
}

.config-label > span:first-child {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
}

.dark .config-label > span:first-child {
  color: #f9fafb;
}

.toggle-group {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toggle-content {
  flex: 1;
}

.toggle-label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.toggle-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
}

.dark .toggle-title {
  color: #f9fafb;
}

.toggle-description {
  font-size: 0.875rem;
  color: #6b7280;
}

.dark .toggle-description {
  color: #9ca3af;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 3.5rem;
  height: 2rem;
  cursor: pointer;
}

.toggle-slider {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #d1d5db;
  border-radius: 2rem;
  transition: all 0.3s;
}

.dark .toggle-slider {
  background: #4b5563;
}

.toggle-slider::before {
  content: '';
  position: absolute;
  height: 1.5rem;
  width: 1.5rem;
  left: 0.25rem;
  bottom: 0.25rem;
  background: white;
  border-radius: 50%;
  transition: all 0.3s;
}

.toggle-slider-active {
  background: #3b82f6;
}

.toggle-slider-active::before {
  transform: translateX(1.5rem);
}

.time-picker-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.time-input {
  padding: 0.75rem 1rem;
  border: 2px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-family: monospace;
  transition: all 0.2s;
  outline: none;
  width: 8rem;
}

.dark .time-input {
  background: #111827;
  border-color: #374151;
  color: #f9fafb;
}

.time-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.time-input:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.time-display {
  font-size: 1rem;
  font-weight: 500;
  color: #6b7280;
  padding: 0.75rem 1rem;
  background: #f9fafb;
  border-radius: 0.5rem;
}

.dark .time-display {
  background: #111827;
  color: #9ca3af;
}

.timeline-container {
  margin-top: 1rem;
}

.timeline {
  display: grid;
  grid-template-columns: repeat(24, 1fr);
  gap: 0.25rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
}

.dark .timeline {
  background: #111827;
  border-color: #374151;
}

.timeline-hour {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.timeline-hour-label {
  font-size: 0.625rem;
  color: #6b7280;
  text-align: center;
  min-height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.dark .timeline-hour-label {
  color: #9ca3af;
}

.timeline-hour-bar {
  width: 100%;
  height: 2rem;
  border-radius: 0.25rem;
  background: #e5e7eb;
  transition: all 0.2s;
}

.dark .timeline-hour-bar {
  background: #374151;
}

.timeline-hour-active .timeline-hour-bar {
  background: #3b82f6;
}

.timeline-hour-current .timeline-hour-bar {
  border: 2px solid #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.3);
}

.timeline-hour-current.timeline-hour-active .timeline-hour-bar {
  background: #2563eb;
  border-color: #f59e0b;
}

.timeline-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  padding: 1rem;
  background: white;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
}

.dark .timeline-legend {
  background: #1f2937;
  border-color: #374151;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.dark .legend-item {
  color: #9ca3af;
}

.legend-color {
  width: 1rem;
  height: 1rem;
  border-radius: 0.25rem;
}

.legend-color-active {
  background: #3b82f6;
}

.legend-color-inactive {
  background: #e5e7eb;
}

.dark .legend-color-inactive {
  background: #374151;
}

.legend-color-current {
  background: #f59e0b;
}

.status-section {
  margin-top: 1rem;
}

.status-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  transition: all 0.2s;
}

.dark .status-card {
  background: #111827;
  border-color: #374151;
}

.status-card-active {
  background: #eff6ff;
  border-color: #3b82f6;
}

.dark .status-card-active {
  background: #1e3a8a;
  border-color: #60a5fa;
}

.status-icon {
  flex-shrink: 0;
}

.status-content {
  flex: 1;
}

.status-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.25rem;
}

.dark .status-title {
  color: #f9fafb;
}

.status-description {
  font-size: 0.875rem;
  color: #6b7280;
}

.dark .status-description {
  color: #9ca3af;
}

/* Messages */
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

@media (max-width: 768px) {
  .timeline {
    grid-template-columns: repeat(12, 1fr);
  }

  .timeline-hour-label {
    font-size: 0.5rem;
  }

  .time-picker-group {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

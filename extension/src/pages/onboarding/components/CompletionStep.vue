<template>
  <div class="completion-step">
    <div class="completion-icon">
      <svg class="w-20 h-20 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
    <h2 class="completion-title">You're All Set!</h2>
    <p class="completion-description">
      Your extension is configured and ready to help you learn vocabulary while browsing.
    </p>
    
    <div class="completion-actions">
      <button
        @click="handleStartLearning"
        class="start-button"
      >
        Start Learning
      </button>
      <button
        @click="handleOpenSettings"
        class="settings-button"
      >
        Open Settings
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import browser from 'webextension-polyfill'

interface Emits {
  (e: 'start-learning'): void
}

const emit = defineEmits<Emits>()

function handleStartLearning() {
  emit('start-learning')
  window.close()
}

function handleOpenSettings() {
  browser.runtime.openOptionsPage()
  window.close()
}
</script>

<style scoped>
.completion-step {
  text-align: center;
  padding: 2rem 0;
}

.completion-icon {
  margin-bottom: 2rem;
  display: flex;
  justify-content: center;
}

.completion-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 1rem;
}

.dark .completion-title {
  color: #f9fafb;
}

.completion-description {
  font-size: 1.125rem;
  color: #6b7280;
  margin-bottom: 2rem;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

.dark .completion-description {
  color: #9ca3af;
}

.completion-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.start-button {
  padding: 0.75rem 2rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.start-button:hover {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.settings-button {
  padding: 0.75rem 2rem;
  background: white;
  color: #374151;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.dark .settings-button {
  background: #1f2937;
  color: #d1d5db;
  border-color: #374151;
}

.settings-button:hover {
  background: #f9fafb;
  border-color: #3b82f6;
  color: #3b82f6;
}

.dark .settings-button:hover {
  background: #374151;
}
</style>

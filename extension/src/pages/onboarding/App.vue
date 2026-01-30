<template>
  <div class="onboarding-page min-h-screen bg-gray-50 dark:bg-gray-900">
    <div class="onboarding-container">
      <div class="progress-indicator">
        <div
          v-for="(step, index) in steps"
          :key="index"
          class="progress-step"
          :class="{
            'progress-step-active': currentStep === index,
            'progress-step-completed': currentStep > index,
          }"
        >
          <div class="progress-step-circle">
            <span v-if="currentStep > index" class="progress-step-check">✓</span>
            <span v-else>{{ index + 1 }}</span>
          </div>
          <div class="progress-step-label">{{ step.label }}</div>
        </div>
      </div>

      <div class="step-content">
        <WelcomeStep v-if="currentStep === 0" />

        <TopicSelectionStep
          v-else-if="currentStep === 1"
          @can-proceed="canProceedToNext = $event"
        />

        <TriggerConfigStep
          v-else-if="currentStep === 2"
          @can-proceed="canProceedToNext = $event"
        />

        <CompletionStep v-else-if="currentStep === 3" @start-learning="handleComplete" />
      </div>

      <div v-if="currentStep < 3" class="navigation-buttons">
        <button
          v-if="currentStep > 0"
          @click="goToPreviousStep"
          class="nav-button nav-button-secondary"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <button
          @click="goToNextStep"
          :disabled="!canProceedToNext"
          class="nav-button nav-button-primary"
        >
          {{ currentStep === 2 ? 'Finish' : 'Next' }}
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { SettingsService } from '../../services/SettingsService'
import WelcomeStep from './components/WelcomeStep.vue'
import TopicSelectionStep from './components/TopicSelectionStep.vue'
import TriggerConfigStep from './components/TriggerConfigStep.vue'
import CompletionStep from './components/CompletionStep.vue'

const currentStep = ref(0)
const canProceedToNext = ref(true)

const steps = [
  { label: 'Welcome' },
  { label: 'Topics' },
  { label: 'Settings' },
  { label: 'Complete' },
]

function goToNextStep() {
  if (currentStep.value < steps.length - 1) {
    currentStep.value++
    canProceedToNext.value = true
  }
}

function goToPreviousStep() {
  if (currentStep.value > 0) {
    currentStep.value--
    canProceedToNext.value = true
  }
}

async function handleComplete() {
  try {
    await SettingsService.updateSettings({
      onboardingCompleted: true,
    })
    console.log('[Onboarding] Onboarding completed')
  } catch (error) {
    console.error('[Onboarding] Error completing onboarding:', error)
  }
}

onMounted(async () => {
  try {
    const settings = await SettingsService.getSettings()
    if (settings.onboardingCompleted) {
      window.location.href = '/src/pages/options/index.html'
    }
  } catch (error) {
    console.error('[Onboarding] Error checking onboarding status:', error)
  }
})
</script>

<style scoped>
.onboarding-page {
  width: 100%;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.onboarding-container {
  width: 100%;
  max-width: 800px;
  background: white;
  border-radius: 1rem;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  padding: 2rem;
}

.dark .onboarding-container {
  background: #1f2937;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
}

.progress-indicator {
  display: flex;
  justify-content: space-between;
  margin-bottom: 3rem;
  position: relative;
}

.progress-indicator::before {
  content: '';
  position: absolute;
  top: 1.5rem;
  left: 0;
  right: 0;
  height: 2px;
  background: #e5e7eb;
  z-index: 0;
}

.dark .progress-indicator::before {
  background: #374151;
}

.progress-step {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
  z-index: 1;
}

.progress-step-circle {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background: #e5e7eb;
  color: #6b7280;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  margin-bottom: 0.5rem;
  transition: all 0.3s;
}

.dark .progress-step-circle {
  background: #374151;
  color: #9ca3af;
}

.progress-step-active .progress-step-circle {
  background: #3b82f6;
  color: white;
  transform: scale(1.1);
}

.progress-step-completed .progress-step-circle {
  background: #10b981;
  color: white;
}

.progress-step-check {
  font-size: 1.25rem;
}

.progress-step-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  text-align: center;
}

.dark .progress-step-label {
  color: #9ca3af;
}

.progress-step-active .progress-step-label {
  color: #3b82f6;
  font-weight: 600;
}

.dark .progress-step-active .progress-step-label {
  color: #60a5fa;
}

.progress-step-completed .progress-step-label {
  color: #10b981;
}

.dark .progress-step-completed .progress-step-label {
  color: #34d399;
}

.step-content {
  min-height: 400px;
  margin-bottom: 2rem;
}

.navigation-buttons {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 2rem;
  border-top: 1px solid #e5e7eb;
}

.dark .navigation-buttons {
  border-top-color: #374151;
}

.nav-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.nav-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.nav-button-primary {
  background: #3b82f6;
  color: white;
  margin-left: auto;
}

.nav-button-primary:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.nav-button-secondary {
  background: white;
  color: #374151;
  border: 1px solid #e5e7eb;
}

.dark .nav-button-secondary {
  background: #1f2937;
  color: #d1d5db;
  border-color: #374151;
}

.nav-button-secondary:hover {
  background: #f9fafb;
  border-color: #3b82f6;
  color: #3b82f6;
}

.dark .nav-button-secondary:hover {
  background: #374151;
}

@media (max-width: 640px) {
  .onboarding-container {
    padding: 1.5rem;
  }

  .progress-indicator {
    margin-bottom: 2rem;
  }

  .progress-step-label {
    font-size: 0.75rem;
  }

  .progress-step-circle {
    width: 2.5rem;
    height: 2.5rem;
  }
}
</style>

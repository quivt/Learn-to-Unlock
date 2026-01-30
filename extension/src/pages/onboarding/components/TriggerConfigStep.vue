<template>
  <div class="trigger-config-step">
    <div class="step-header">
      <h2 class="step-title">Configure Trigger Settings</h2>
      <p class="step-description">
        Set how often vocabulary tasks appear. You can adjust this anytime in settings.
      </p>
    </div>
    <TriggerConfig />
    
    <div class="description-language-section">
      <h3 class="section-title">Description Language</h3>
      <p class="section-description">
        Choose which language(s) to display for vocabulary definitions.
      </p>
      <DescriptionLanguageSelector />
    </div>
    <div class="recommendations">
      <div class="recommendation-item">
        <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <div class="recommendation-title">Recommended for beginners</div>
          <div class="recommendation-desc">Start with 10-15 minutes between tasks</div>
        </div>
      </div>
      <div class="recommendation-item">
        <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <div class="recommendation-title">For active learners</div>
          <div class="recommendation-desc">5-10 minutes provides more practice</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import TriggerConfig from '../../options/components/TriggerConfig.vue'
import DescriptionLanguageSelector from '../../options/components/DescriptionLanguageSelector.vue'

interface Emits {
  (e: 'can-proceed', canProceed: boolean): void
}

const emit = defineEmits<Emits>()

onMounted(() => {
  emit('can-proceed', true)
})
</script>

<style scoped>
.trigger-config-step {
  width: 100%;
}

.step-header {
  text-align: center;
  margin-bottom: 2rem;
}

.step-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 0.5rem;
}

.dark .step-title {
  color: #f9fafb;
}

.step-description {
  font-size: 1rem;
  color: #6b7280;
}

.dark .step-description {
  color: #9ca3af;
}

.recommendations {
  margin-top: 2rem;
  padding: 1.5rem;
  background: #f9fafb;
  border-radius: 0.75rem;
  border: 1px solid #e5e7eb;
}

.dark .recommendations {
  background: #111827;
  border-color: #374151;
}

.recommendation-item {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.recommendation-item:last-child {
  margin-bottom: 0;
}

.recommendation-title {
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.25rem;
}

.dark .recommendation-title {
  color: #f9fafb;
}

.recommendation-desc {
  font-size: 0.875rem;
  color: #6b7280;
}

.dark .recommendation-desc {
  color: #9ca3af;
}

.description-language-section {
  margin-top: 2rem;
  padding: 1.5rem;
  background: #f9fafb;
  border-radius: 0.75rem;
  border: 1px solid #e5e7eb;
}

.dark .description-language-section {
  background: #111827;
  border-color: #374151;
}

.section-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.5rem;
}

.dark .section-title {
  color: #f9fafb;
}

.section-description {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 1rem;
}

.dark .section-description {
  color: #9ca3af;
}
</style>

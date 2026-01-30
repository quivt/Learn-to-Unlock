<template>
  <div class="topic-selection-step">
    <div class="step-header">
      <h2 class="step-title">Choose Your Topics</h2>
      <p class="step-description">
        Select at least one vocabulary topic to get started. You can change this later in settings.
      </p>
    </div>
    <TopicSelector />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { SettingsService } from '../../../services/SettingsService'
import TopicSelector from '../../options/components/TopicSelector.vue'

interface Emits {
  (e: 'can-proceed', canProceed: boolean): void
}

const emit = defineEmits<Emits>()

const selectedCount = ref(0)

async function checkTopicsSelected() {
  try {
    const settings = await SettingsService.getSettings()
    const count = settings.selectedTopics?.length || 0
    selectedCount.value = count
    emit('can-proceed', count > 0)
  } catch (error) {
    console.error('[TopicSelectionStep] Error checking topics:', error)
    emit('can-proceed', false)
  }
}

let checkInterval: number | null = null

onMounted(async () => {
  await checkTopicsSelected()
  
  SettingsService.onSettingsChanged(async (settings) => {
    const count = settings.selectedTopics?.length || 0
    selectedCount.value = count
    emit('can-proceed', count > 0)
  })
  
  checkInterval = window.setInterval(checkTopicsSelected, 1000)
})

onUnmounted(() => {
  if (checkInterval !== null) {
    clearInterval(checkInterval)
  }
})
</script>

<style scoped>
.topic-selection-step {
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
</style>

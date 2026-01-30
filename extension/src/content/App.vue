<template>
  <OverlayContainer
    v-if="showOverlay"
    :task="currentTaskData"
    @complete="handleComplete"
    @skip="handleSkip"
  />
</template>

<script setup lang="ts">
import { ref, inject, onMounted, onUnmounted, type Ref } from 'vue'
import OverlayContainer from './components/OverlayContainer.vue'
import type { VocabularyTask } from '../types'

const onTaskComplete = inject<(attempts: number, timeSpent: number) => void>('onTaskComplete')
const onTaskSkip = inject<() => void>('onTaskSkip')

const showOverlay = ref(false)
const currentTaskData: Ref<VocabularyTask | null> = ref(null)

function handleShow(event: CustomEvent) {
  currentTaskData.value = event.detail.task
  showOverlay.value = true
}

function handleHide() {
  showOverlay.value = false
  setTimeout(() => {
    currentTaskData.value = null
  }, 300)
}

function handleComplete(data: { attempts: number; timeSpent: number }) {
  onTaskComplete?.(data.attempts, data.timeSpent)
}

function handleSkip() {
  onTaskSkip?.()
}

onMounted(() => {
  window.addEventListener('learn-to-unlock:show', handleShow as EventListener)
  window.addEventListener('learn-to-unlock:hide', handleHide)
})

onUnmounted(() => {
  window.removeEventListener('learn-to-unlock:show', handleShow as EventListener)
  window.removeEventListener('learn-to-unlock:hide', handleHide)
})
</script>

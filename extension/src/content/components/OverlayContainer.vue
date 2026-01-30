<template>
  <Transition name="fade">
    <div
      v-if="visible"
      class="learn-to-unlock-overlay"
      @click.self="handleBackdropClick"
      role="dialog"
      aria-modal="true"
      aria-labelledby="overlay-title"
      @keydown.esc="handleEscape"
    >
      <a href="#overlay-content" class="skip-link">Skip to task content</a>
      
      <div 
        id="overlay-content"
        class="overlay-content"
        ref="overlayContentRef"
        tabindex="-1"
      >
        <TextInputTask
          v-if="task && task.taskType === 'text-input'"
          :task="task"
          @complete="handleComplete"
          @skip="handleSkip"
        />
        <ImageRecognitionTask
          v-else-if="task && task.taskType === 'image-recognition'"
          :task="task"
          @complete="handleComplete"
          @skip="handleSkip"
        />
        <div v-else-if="task" class="unsupported-task">
          <p>Unsupported task type: {{ task.taskType }}</p>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted, nextTick } from 'vue'
import TextInputTask from './TextInputTask.vue'
import ImageRecognitionTask from './ImageRecognitionTask.vue'
import type { VocabularyTask } from '../../types'

interface Props {
  task: VocabularyTask | null
}

interface Emits {
  (e: 'complete', data: { attempts: number; timeSpent: number }): void
  (e: 'skip'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const visible = ref(false)
const startTime = ref<number>(Date.now())
const overlayContentRef = ref<HTMLElement | null>(null)
const previousActiveElement = ref<HTMLElement | null>(null)

watch(() => props.task, async (newTask) => {
  if (newTask) {
    const overlayStartTime = performance.now()
    
    previousActiveElement.value = document.activeElement as HTMLElement
    visible.value = true
    startTime.value = Date.now()
    updatePointerEvents(true)
    
    await nextTick()
    if (overlayContentRef.value) {
      overlayContentRef.value.focus()
    }
    
    const overlayDisplayTime = performance.now() - overlayStartTime
    if (overlayDisplayTime > 200) {
      console.warn(`[OverlayContainer] Overlay display took ${overlayDisplayTime.toFixed(2)}ms (target: <200ms)`)
    } else {
      console.log(`[OverlayContainer] Overlay displayed in ${overlayDisplayTime.toFixed(2)}ms`)
    }
  } else {
    visible.value = false
    updatePointerEvents(false)
    
    if (previousActiveElement.value) {
      previousActiveElement.value.focus()
      previousActiveElement.value = null
    }
  }
}, { immediate: true })

function updatePointerEvents(enabled: boolean) {
  const shadowHost = document.getElementById('learn-to-unlock-root')
  if (shadowHost) {
    shadowHost.style.pointerEvents = enabled ? 'auto' : 'none'
  }
}

function handleBackdropClick() {
  console.log('[Overlay] Backdrop clicked - task must be completed')
}

function handleComplete(data: { attempts: number; timeSpent: number }) {
  emit('complete', data)
  visible.value = false
  updatePointerEvents(false)
}

function handleSkip() {
  emit('skip')
  visible.value = false
  updatePointerEvents(false)
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    handleSkip()
  }
}

function handleFocusTrap(event: Event) {
  const keyboardEvent = event as KeyboardEvent
  if (keyboardEvent.key !== 'Tab') return
  
  if (!overlayContentRef.value) return
  
  const focusableElements = overlayContentRef.value.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  )
  
  if (focusableElements.length === 0) return
  
  const firstElement = focusableElements[0] as HTMLElement
  const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement
  
  if (document.activeElement === firstElement && keyboardEvent.shiftKey) {
    keyboardEvent.preventDefault()
    lastElement.focus()
  } else if (document.activeElement === lastElement && !keyboardEvent.shiftKey) {
    keyboardEvent.preventDefault()
    firstElement.focus()
  }
}

onMounted(() => {
  console.log('[OverlayContainer] Mounted with task:', props.task?.word)
  
  if (overlayContentRef.value) {
    overlayContentRef.value.addEventListener('keydown', handleFocusTrap as EventListener)
  }
})

onUnmounted(() => {
  if (overlayContentRef.value) {
    overlayContentRef.value.removeEventListener('keydown', handleFocusTrap as EventListener)
  }
})
</script>

<style>
</style>

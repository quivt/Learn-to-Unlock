<template>
  <div @keydown="handleKeyboardNavigation">
    <TaskLayout
      :task="task"
      :show-shake="showShake"
      :show-success="showSuccess"
      :attempts="attempts"
      :max-attempts="maxAttempts"
      title-id="image-task-title"
    >
    <template #body>
      <div v-if="imageLoading" class="image-loading">
        <div class="skeleton-image">
          <div class="skeleton-shimmer"></div>
        </div>
        <p class="loading-text">Loading image...</p>
      </div>

      <div v-else-if="task.imageUrl" class="image-container">
        <img
          :src="task.imageUrl"
          :alt="`Image for ${task.word}`"
          class="task-image"
          @load="handleImageLoad"
          @error="handleImageError"
        />
      </div>

      <div v-else class="image-error">
        <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <p>Image could not be loaded</p>
      </div>

      <div class="question">
        <h2 class="question-title">What word does this image represent?</h2>
        <p class="question-hint">Select the correct answer from the options below</p>
        <p class="keyboard-hint" aria-label="Keyboard shortcuts: Press 1, 2, 3, or 4 to select an option">
          <span class="keyboard-hint-text">Press 1-4 to select an option</span>
        </p>
      </div>

      <div class="options-container" role="radiogroup" aria-labelledby="image-task-title">
        <button
          v-for="(option, index) in task.multipleChoiceOptions"
          :key="index"
          class="option-button"
          :class="{
            'option-selected': selectedIndex === index,
            'option-correct': showSuccess && index === task.correctAnswerIndex,
            'option-incorrect': selectedIndex === index && showError,
            'option-disabled': isSuccess || showError,
          }"
          :disabled="isSuccess || showError"
          :aria-label="`Option ${index + 1}: ${option}`"
          :aria-pressed="selectedIndex === index ? 'true' : 'false'"
          :aria-describedby="showSuccess && index === task.correctAnswerIndex ? 'success-message' : showError && selectedIndex === index ? 'error-message' : undefined"
          role="radio"
          @click="selectOption(index)"
        >
          <span class="option-number" aria-hidden="true">{{ index + 1 }}</span>
          <span class="option-text">{{ option }}</span>
          <span v-if="showSuccess && index === task.correctAnswerIndex" class="option-checkmark" aria-hidden="true">
            <svg class="checkmark-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
            </svg>
          </span>
        </button>
      </div>

      <div 
        v-if="showError" 
        id="error-message"
        class="feedback-message error-message"
        role="alert"
        aria-live="assertive"
      >
        <svg class="feedback-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
        <span>Incorrect! Try again ({{ attempts }}/{{ maxAttempts }})</span>
      </div>

      <div 
        v-if="showSuccess" 
        id="success-message"
        class="feedback-message success-message"
        role="status"
        aria-live="polite"
      >
        <span class="checkmark-large" aria-hidden="true">✓</span>
        <span>Correct! Well done!</span>
      </div>
    </template>

    <template #actions>
      <button
        v-if="!isSuccess && selectedIndex !== null"
        class="btn btn-primary"
        @click="checkAnswer"
        :disabled="selectedIndex === null"
        aria-label="Check your selected answer"
      >
        Check Answer
      </button>

      <button
        class="btn btn-ghost"
        @click="skipTask"
        aria-label="Skip this task"
      >
        Skip
      </button>
    </template>
    </TaskLayout>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { VocabularyTask } from '../../types'
import TaskLayout from './TaskLayout.vue'

interface Props {
  task: VocabularyTask
}

interface Emits {
  (e: 'complete', data: { attempts: number; timeSpent: number }): void
  (e: 'skip'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const selectedIndex = ref<number | null>(null)
const attempts = ref(0)
const maxAttempts = 5
const showError = ref(false)
const showSuccess = ref(false)
const showShake = ref(false)
const imageLoading = ref(true)
const startTime = ref<number>(Date.now())

const isSuccess = computed(() => showSuccess.value)

function handleImageLoad() {
  imageLoading.value = false
}

function handleImageError() {
  imageLoading.value = false
  console.error('[ImageRecognitionTask] Image failed to load:', props.task.imageUrl)
}

function selectOption(index: number) {
  if (isSuccess.value || showError.value) return

  selectedIndex.value = index
  showError.value = false
}

function handleKeyboardNavigation(event: KeyboardEvent) {
  if (isSuccess.value) return

  const key = event.key
  if (key >= '1' && key <= '4') {
    const optionIndex = parseInt(key) - 1
    if (props.task.multipleChoiceOptions && optionIndex < props.task.multipleChoiceOptions.length) {
      event.preventDefault()
      selectOption(optionIndex)
      
      const buttons = document.querySelectorAll('.option-button')
      if (buttons[optionIndex]) {
        ;(buttons[optionIndex] as HTMLElement).focus()
      }
    }
  }
  
  if (key === 'Enter' && selectedIndex.value !== null && !showError.value) {
    event.preventDefault()
    checkAnswer()
  }
}

function checkAnswer() {
  if (selectedIndex.value === null) return

  attempts.value++

  const isCorrect = selectedIndex.value === props.task.correctAnswerIndex

  if (isCorrect) {
    handleCorrectAnswer()
  } else {
    handleIncorrectAnswer()
  }
}

function handleCorrectAnswer() {
  console.log('[ImageRecognitionTask] Correct answer!')

  showSuccess.value = true
  showError.value = false

  const timeSpent = Math.floor((Date.now() - startTime.value) / 1000)

  setTimeout(() => {
    emit('complete', {
      attempts: attempts.value,
      timeSpent,
    })
  }, 2000)
}

function handleIncorrectAnswer() {
  console.log('[ImageRecognitionTask] Incorrect answer')

  showError.value = true
  showShake.value = true

  setTimeout(() => {
    showShake.value = false
  }, 500)

  setTimeout(() => {
    showError.value = false
    selectedIndex.value = null
  }, 2000)

  if (attempts.value >= maxAttempts) {
    setTimeout(() => {
      showCorrectAnswer()
    }, 1000)
  }
}

function showCorrectAnswer() {
  selectedIndex.value = props.task.correctAnswerIndex ?? null
  setTimeout(() => {
    handleCorrectAnswer()
  }, 1000)
}

function skipTask() {
  emit('skip')
}

onMounted(() => {
  if (props.task.imageUrl) {
    setTimeout(() => {
      if (imageLoading.value) {
        imageLoading.value = false
      }
    }, 5000)
  } else {
    imageLoading.value = false
  }
})
</script>

<style>
</style>

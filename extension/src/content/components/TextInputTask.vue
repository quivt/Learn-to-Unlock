<template>
  <TaskLayout
    :task="task"
    :show-shake="showShake"
    :show-success="showSuccess"
    :attempts="attempts"
    :max-attempts="maxAttempts"
    title-id="text-input-task-title"
  >
    <template #body>
      <div class="definition">
        <div class="definition-header">
          <h2 class="definition-title">What word means:</h2>
          <button
            v-if="hasVietnameseDefinition"
            type="button"
            class="definition-lang-toggle"
            @click="cycleDescriptionLanguage"
            :aria-label="`Toggle definition language (current: ${languageToggleLabel})`"
            title="Switch between English and Vietnamese"
          >
            <svg 
              class="lang-icon" 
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
            <span class="lang-label">{{ languageToggleLabel }}</span>
            <svg 
              class="lang-arrow" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path 
                stroke-linecap="round" 
                stroke-linejoin="round" 
                stroke-width="2" 
                d="M8 7l4-4 4 4m0 6l-4 4-4-4"
              />
            </svg>
          </button>
        </div>
        <p class="definition-text">{{ displayedDefinition }}</p>
      </div>

      <div class="example">
        <h3 class="example-title">Example:</h3>
        <p class="example-text">"{{ task.exampleSentence }}"</p>
      </div>

      <div class="input-container">
        <label for="word-input" class="input-label">
          Type the word:
        </label>
        <input
          id="word-input"
          ref="inputRef"
          v-model="userAnswer"
          type="text"
          class="input-field"
          :class="{
            'input-error': showError,
            'input-success': showSuccess,
          }"
          :placeholder="getPlaceholder(attempts, maxAttempts)"
          :disabled="isSuccess"
          :aria-invalid="showError"
          :aria-describedby="showError ? 'error-message' : showSuccess ? 'success-message' : undefined"
          aria-label="Type the vocabulary word"
          @keyup.enter="checkAnswer"
          @input="handleInput"
        />

        <div v-if="hint" class="hint">
          💡 Hint: {{ hint }}
        </div>

        <div 
          v-if="showError" 
          id="error-message"
          class="error-message"
          role="alert"
          aria-live="assertive"
        >
          ❌ Incorrect! Try again ({{ attempts }}/{{ maxAttempts }})
        </div>

        <div 
          v-if="showSuccess" 
          id="success-message"
          class="success-message"
          role="status"
          aria-live="polite"
        >
          <span class="checkmark" aria-hidden="true">✓</span>
          <span>Correct! Well done!</span>
        </div>
      </div>
    </template>

    <template #actions>
      <button
        v-if="!isSuccess"
        class="btn btn-primary"
        @click="checkAnswer"
        :disabled="!userAnswer.trim()"
        aria-label="Check your answer"
      >
        Check Answer
      </button>

      <button
        v-if="!isSuccess && attempts > 0"
        class="btn btn-secondary"
        @click="getHint"
        :disabled="!canShowHint"
        :aria-label="`Get hint (${attempts} attempts remaining)`"
      >
        Get Hint ({{ attempts }})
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
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import type { VocabularyTask } from '../../types'
import TaskLayout from './TaskLayout.vue'
import { useDescriptionLanguage } from '../composables/useDescriptionLanguage'
import { useTaskState } from '../composables/useTaskState'
import { useHintGenerator } from '../composables/useHintGenerator'
import { useTextInputTask } from '../composables/useTextInputTask'

interface Props {
  task: VocabularyTask
}

interface Emits {
  (e: 'complete', data: { attempts: number; timeSpent: number }): void
  (e: 'skip'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const userAnswer = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

const {
  hasVietnameseDefinition,
  languageToggleLabel,
  displayedDefinition,
  cycleDescriptionLanguage,
} = useDescriptionLanguage(props.task)

const {
  attempts,
  maxAttempts,
  showError,
  showSuccess,
  showShake,
  isSuccess,
  canShowHint,
  hasReachedMaxAttempts,
  incrementAttempts,
  setSuccess,
  setError,
  getTimeSpent,
  SUCCESS_DISPLAY_DURATION,
  CORRECT_ANSWER_DELAY,
  AUTO_COMPLETE_DELAY,
} = useTaskState()

const { isAnswerCorrect, getPlaceholder } = useTextInputTask(props.task)

const { hint, generateHint, setCorrectAnswerHint } = useHintGenerator(
  props.task.word,
  attempts
)

function checkAnswer() {
  if (!userAnswer.value.trim()) return

  incrementAttempts()

  console.log('[TextInputTask] Checking answer:', {
    userAnswer: userAnswer.value,
    correctAnswer: props.task.correctAnswer,
  })

  if (isAnswerCorrect(userAnswer.value)) {
    handleCorrectAnswer()
  } else {
    handleIncorrectAnswer()
  }
}

function handleCorrectAnswer() {
  console.log('[TextInputTask] Correct answer!')

  setSuccess()

  setTimeout(() => {
    emit('complete', {
      attempts: attempts.value,
      timeSpent: getTimeSpent(),
    })
  }, SUCCESS_DISPLAY_DURATION)
}

function handleIncorrectAnswer() {
  console.log('[TextInputTask] Incorrect answer')

  setError()

  if (attempts.value >= 2 && !hint.value) {
    generateHint()
  }

  if (hasReachedMaxAttempts.value) {
    setTimeout(() => {
      showCorrectAnswer()
    }, CORRECT_ANSWER_DELAY)
  }

  userAnswer.value = ''
  focusInput()
}

function showCorrectAnswer() {
  setCorrectAnswerHint()
  userAnswer.value = props.task.word

  setTimeout(() => {
    handleCorrectAnswer()
  }, AUTO_COMPLETE_DELAY)
}

function focusInput() {
  nextTick(() => {
    inputRef.value?.focus()
  })
}

function getHint() {
  generateHint()
}

function handleInput() {
  showError.value = false
}

function skipTask() {
  emit('skip')
}

onMounted(() => {
  nextTick(() => {
    focusInput()
  })
})
</script>

<style scoped>
</style>

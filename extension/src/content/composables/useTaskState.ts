import { ref, computed } from 'vue'

const MAX_ATTEMPTS = 5
const SHAKE_DURATION = 500
const ERROR_DISPLAY_DURATION = 2000
const SUCCESS_DISPLAY_DURATION = 2500
const CORRECT_ANSWER_DELAY = 1000
const AUTO_COMPLETE_DELAY = 2000

export function useTaskState() {
  const attempts = ref(0)
  const showError = ref(false)
  const showSuccess = ref(false)
  const showShake = ref(false)
  const startTime = ref<number>(Date.now())

  const isSuccess = computed(() => showSuccess.value)
  const canShowHint = computed(() => attempts.value > 0 && attempts.value < MAX_ATTEMPTS)
  const hasReachedMaxAttempts = computed(() => attempts.value >= MAX_ATTEMPTS)

  function incrementAttempts() {
    attempts.value++
  }

  function setSuccess() {
    showSuccess.value = true
    showError.value = false
  }

  function setError() {
    showError.value = true
    showShake.value = true

    setTimeout(() => {
      showShake.value = false
    }, SHAKE_DURATION)

    setTimeout(() => {
      showError.value = false
    }, ERROR_DISPLAY_DURATION)
  }

  function getTimeSpent(): number {
    return Math.floor((Date.now() - startTime.value) / 1000)
  }

  function reset() {
    attempts.value = 0
    showError.value = false
    showSuccess.value = false
    showShake.value = false
    startTime.value = Date.now()
  }

  return {
    attempts,
    maxAttempts: MAX_ATTEMPTS,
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
    reset,
    SUCCESS_DISPLAY_DURATION,
    CORRECT_ANSWER_DELAY,
    AUTO_COMPLETE_DELAY,
  }
}

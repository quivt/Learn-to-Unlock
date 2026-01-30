import type { VocabularyTask } from '../../types'

export function useTextInputTask(task: VocabularyTask) {
  function normalizeAnswer(answer: string): string {
    return answer.trim().toLowerCase()
  }

  function isAnswerCorrect(userInput: string): boolean {
    const normalizedAnswer = normalizeAnswer(userInput)
    const normalizedCorrect = task.correctAnswer.toLowerCase()
    return normalizedAnswer === normalizedCorrect
  }

  function getPlaceholder(attempts: number, maxAttempts: number): string {
    if (attempts === 0) {
      return 'Type your answer here...'
    }

    if (attempts < maxAttempts) {
      return 'Try again...'
    }

    return 'See hint above'
  }

  return {
    normalizeAnswer,
    isAnswerCorrect,
    getPlaceholder,
  }
}

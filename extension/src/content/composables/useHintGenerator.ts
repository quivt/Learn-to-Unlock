import { ref, computed, type Ref } from 'vue'

export function useHintGenerator(word: string, attempts: Ref<number>) {
	const hint = ref('')

	const hasHint = computed(() => !!hint.value)

	function generateHint() {
		const currentAttempts = attempts.value
		if (currentAttempts === 1) {
			hint.value = `The word has ${word.length} letters`
			return
		}
		if (currentAttempts === 2) {
			hint.value = `The word starts with "${word[0]}"`
			return
		}
		if (currentAttempts === 3) {
			hint.value = `The word is "${word[0]}${'_'.repeat(word.length - 2)}${word[word.length - 1]}"`
			return
		}
		// Reveal half the letters
		const revealed = Math.ceil(word.length / 2)
		let hintText = ''
		for (let i = 0; i < word.length; i++) {
			if (i < revealed || i === word.length - 1) {
				hintText += word[i]
			} else {
				hintText += '_'
			}
		}
		hint.value = `The word is "${hintText}"`
	}

	function setCorrectAnswerHint() {
		hint.value = `The correct answer is: ${word}`
	}

	function clearHint() {
		hint.value = ''
	}

	return {
		hint,
		hasHint,
		generateHint,
		setCorrectAnswerHint,
		clearHint,
	}
}

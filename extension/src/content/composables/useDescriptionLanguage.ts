import { ref, computed, onMounted } from 'vue'
import type { VocabularyTask } from '../../types'
import type { ExtensionSettings } from '../../types/settings'
import { SettingsService } from '../../services/SettingsService'

export function useDescriptionLanguage(task: VocabularyTask) {
  const settings = ref<ExtensionSettings | null>(null)
  const descriptionLanguage = ref<'en' | 'vi' | 'both'>('en')

  const hasVietnameseDefinition = computed(() => !!task.definitionVi)

  const languageToggleLabel = computed(() => {
    if (descriptionLanguage.value === 'en') return 'EN'
    if (descriptionLanguage.value === 'vi') return 'VI'
    return 'EN+VI'
  })

  const displayedDefinition = computed(() => {
    const en = task.definition
    const vi = task.definitionVi
    const lang = descriptionLanguage.value

    if (!vi) {
      return en
    }

    if (lang === 'en') return en
    if (lang === 'vi') return vi || en
    // both
    return `${en} / ${vi}`
  })

  function cycleDescriptionLanguage() {
    if (!hasVietnameseDefinition.value) return

    if (descriptionLanguage.value === 'en') {
      descriptionLanguage.value = 'vi'
    } else if (descriptionLanguage.value === 'vi') {
      descriptionLanguage.value = 'both'
    } else {
      descriptionLanguage.value = 'en'
    }
  }

  function initializeFromSettings() {
    SettingsService.getSettings()
      .then((loaded) => {
        settings.value = loaded
        descriptionLanguage.value = loaded.descriptionLanguage ?? 'en'
      })
      .catch((error) => {
        console.error('[useDescriptionLanguage] Failed to load settings:', error)
      })
  }

  onMounted(() => {
    initializeFromSettings()
  })

  return {
    hasVietnameseDefinition,
    languageToggleLabel,
    displayedDefinition,
    cycleDescriptionLanguage,
  }
}

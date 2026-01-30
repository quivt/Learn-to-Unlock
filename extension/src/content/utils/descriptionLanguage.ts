import { SettingsService } from '../../services/SettingsService'
import type { VocabularyTask } from '../../types'

/**
 * Description display configuration based on user preference and available data
 */
export interface DescriptionDisplay {
  showEnglish: boolean
  showVietnamese: boolean
  fallbackNote?: string
}

/**
 * Get description language display configuration based on user preference and task data
 * 
 * @param task - The vocabulary task with definition and optional definitionVi
 * @param preference - User's description language preference ('en' | 'vi' | 'both')
 * @returns Configuration for what to display
 */
export function getDescriptionDisplay(
  task: VocabularyTask,
  preference: 'en' | 'vi' | 'both'
): DescriptionDisplay {
  const hasVietnamese = Boolean(task.definitionVi && task.definitionVi.trim().length > 0)
  const hasEnglish = Boolean(task.definition && task.definition.trim().length > 0)

  // Always ensure we have something to show
  if (!hasEnglish && !hasVietnamese) {
    return {
      showEnglish: false,
      showVietnamese: false,
      fallbackNote: 'Definition not available',
    }
  }

  switch (preference) {
    case 'en':
      return {
        showEnglish: true,
        showVietnamese: false,
      }

    case 'vi':
      if (hasVietnamese) {
        return {
          showEnglish: false,
          showVietnamese: true,
        }
      } else {
        // Fallback to English with note
        return {
          showEnglish: true,
          showVietnamese: false,
          fallbackNote: 'Vietnamese translation not available, showing English',
        }
      }

    case 'both':
      return {
        showEnglish: hasEnglish,
        showVietnamese: hasVietnamese,
        fallbackNote: !hasVietnamese && hasEnglish
          ? 'Vietnamese translation not available'
          : undefined,
      }

    default:
      // Fallback to English if preference is invalid
      return {
        showEnglish: true,
        showVietnamese: false,
      }
  }
}

/**
 * Get description language preference from settings
 * 
 * @returns User's description language preference
 */
export async function getDescriptionLanguagePreference(): Promise<'en' | 'vi' | 'both'> {
  try {
    const settings = await SettingsService.getSettings()
    return settings.descriptionLanguage || 'en'
  } catch (error) {
    console.error('[descriptionLanguage] Error getting preference:', error)
    return 'en' // Default fallback
  }
}

/**
 * Get description display configuration for a task using current user preference
 * 
 * @param task - The vocabulary task
 * @returns Promise resolving to display configuration
 */
export async function getDescriptionDisplayForTask(
  task: VocabularyTask
): Promise<DescriptionDisplay> {
  const preference = await getDescriptionLanguagePreference()
  return getDescriptionDisplay(task, preference)
}

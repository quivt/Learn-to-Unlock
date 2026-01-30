<template>
  <div 
    class="task-layout" 
    :class="{ 'task-shake': showShake, 'task-success': showSuccess }"
    role="region"
    :aria-labelledby="titleId"
  >
    <div class="task-card">
      <!-- Header -->
      <div class="task-header">
        <div class="task-topic" :id="titleId" aria-label="Topic">
          {{ task.topicName }}
        </div>
        <div class="task-difficulty">
          <span 
            class="badge" 
            :class="`badge-${task.difficulty}`"
            :aria-label="`Difficulty: ${task.difficulty}`"
          >
            {{ task.difficulty }}
          </span>
        </div>
      </div>

      <!-- Body slot for task-specific content -->
      <div class="task-content">
        <slot name="body" />
      </div>

      <!-- Actions slot -->
      <div class="actions">
        <slot name="actions" />
      </div>

      <!-- Progress indicator -->
      <div class="progress">
        <div class="progress-dots">
          <span
            v-for="i in maxAttempts"
            :key="i"
            class="dot"
            :class="{
              'dot-active': i <= attempts,
              'dot-error': i <= attempts && !isSuccess,
              'dot-success': isSuccess,
            }"
          ></span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { VocabularyTask } from '../../types'

interface Props {
  task: VocabularyTask
  showShake?: boolean
  showSuccess?: boolean
  attempts?: number
  maxAttempts?: number
  titleId?: string
}

const props = withDefaults(defineProps<Props>(), {
  showShake: false,
  showSuccess: false,
  attempts: 0,
  maxAttempts: 5,
  titleId: 'task-title',
})

const isSuccess = computed(() => props.showSuccess)
</script>

<style>
</style>

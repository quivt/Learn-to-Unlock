<template>
  <div class="word-card">
    <div class="card-header">
      <div class="word-title">
        <h3 class="word">{{ entry.word }}</h3>
        <span class="badge" :class="`badge-${entry.difficulty}`">
          {{ entry.difficulty }}
        </span>
      </div>
      <div class="topic-badge-container">
        <span class="topic-badge">
          <svg class="topic-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          {{ entry.topicName }}
        </span>
      </div>
    </div>

    <div class="definition">
      {{ entry.definition }}
    </div>

    <div class="example">
      <svg class="quote-icon" fill="currentColor" viewBox="0 0 24 24">
        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
      </svg>
      <p class="example-text">{{ entry.exampleSentence }}</p>
    </div>

    <div class="metrics">
      <div class="metric">
        <span class="metric-label">Completed</span>
        <span class="metric-value">{{ formattedDate }}</span>
      </div>
      <div class="metric">
        <span class="metric-label">Attempts</span>
        <span class="metric-value">
          {{ entry.attemptsRequired }}
          <span v-if="entry.correctOnFirstTry" class="success-badge">
            ✓ First try!
          </span>
        </span>
      </div>
      <div class="metric">
        <span class="metric-label">Time</span>
        <span class="metric-value">{{ formattedTimeSpent }}</span>
      </div>
      <div class="metric">
        <span class="metric-label">Task Type</span>
        <span class="metric-value task-type">
          <svg v-if="entry.taskType === 'text-input'" class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          <svg v-else class="icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {{ entry.taskType === 'text-input' ? 'Text Input' : 'Image Recognition' }}
        </span>
      </div>
    </div>

    <div v-if="entry.imageUrl && entry.taskType === 'image-recognition'" class="card-image-container">
      <div class="image-thumbnail-wrapper">
        <img
          :src="entry.imageUrl"
          :alt="`Image for ${entry.word}`"
          class="image-thumbnail"
          loading="lazy"
          @click="expandImage"
        />
        <div class="expand-overlay" @click="expandImage">
          <svg class="expand-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
          </svg>
          <span class="expand-text">Click to expand</span>
        </div>
      </div>
    </div>

    <Transition name="modal">
      <div v-if="showImageModal" class="image-modal" @click="closeImageModal">
        <div class="modal-backdrop"></div>
        <div class="modal-content" @click.stop>
          <button class="modal-close" @click="closeImageModal" aria-label="Close image">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <img
            :src="entry.imageUrl"
            :alt="`Full-size image for ${entry.word}`"
            class="modal-image"
            @load="imageLoaded = true"
          />
          <div v-if="!imageLoaded" class="modal-loading">
            <div class="loading-spinner"></div>
            <p>Loading image...</p>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { formatDistanceToNow, format } from 'date-fns'
import type { HistoryEntry } from '../../../types/history'

interface Props {
  entry: HistoryEntry
}

const props = defineProps<Props>()

const showImageModal = ref(false)
const imageLoaded = ref(false)

const formattedDate = computed(() => {
  const date = new Date(props.entry.completedAt)
  const now = new Date()
  const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    return 'Today, ' + format(date, 'h:mm a')
  } else if (diffDays === 1) {
    return 'Yesterday, ' + format(date, 'h:mm a')
  } else if (diffDays < 7) {
    return formatDistanceToNow(date, { addSuffix: true })
  } else {
    return format(date, 'MMM d, yyyy')
  }
})

const formattedTimeSpent = computed(() => {
  const seconds = props.entry.timeSpent
  if (seconds < 60) {
    return `${seconds}s`
  } else {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}m ${remainingSeconds}s`
  }
})

function expandImage() {
  if (!props.entry.imageUrl) return
  showImageModal.value = true
  imageLoaded.value = false
  document.body.style.overflow = 'hidden'
}

function closeImageModal() {
  showImageModal.value = false
  imageLoaded.value = false
  document.body.style.overflow = ''
}
</script>

<style scoped>
.word-card {
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.word-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #f3f4f6;
}

.word-title {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.word {
  font-size: 1.5rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}

.badge-beginner {
  background: #dcfce7;
  color: #166534;
}

.badge-intermediate {
  background: #dbeafe;
  color: #1e40af;
}

.badge-advanced {
  background: #fce7f3;
  color: #9f1239;
}

.topic-badge-container {
  display: flex;
  align-items: center;
}

.topic-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.375rem 0.75rem;
  background: #eff6ff;
  color: #1e40af;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.topic-icon {
  width: 0.875rem;
  height: 0.875rem;
  flex-shrink: 0;
}

.definition {
  font-size: 1rem;
  line-height: 1.5;
  color: #374151;
}

.example {
  position: relative;
  padding: 1rem;
  background: #f9fafb;
  border-left: 4px solid #3b82f6;
  border-radius: 0.5rem;
}

.quote-icon {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  width: 1rem;
  height: 1rem;
  color: #9ca3af;
  opacity: 0.5;
}

.example-text {
  font-size: 0.875rem;
  font-style: italic;
  color: #6b7280;
  margin: 0;
  padding-left: 1.5rem;
}

.metrics {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  padding-top: 1rem;
  border-top: 1px solid #f3f4f6;
}

.metric {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.metric-label {
  font-size: 0.75rem;
  color: #9ca3af;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.metric-value {
  font-size: 0.875rem;
  color: #111827;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.success-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.125rem 0.5rem;
  background: #dcfce7;
  color: #166534;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.task-type {
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.icon {
  width: 1rem;
  height: 1rem;
  color: #6b7280;
}

.card-image-container {
  margin-top: 0.5rem;
}

.image-thumbnail-wrapper {
  position: relative;
  border-radius: 0.5rem;
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  background: #f9fafb;
}

.image-thumbnail-wrapper:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.image-thumbnail {
  width: 100%;
  height: 150px;
  object-fit: cover;
  display: block;
  transition: opacity 0.2s;
}

.image-thumbnail-wrapper:hover .image-thumbnail {
  opacity: 0.9;
}

.expand-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  opacity: 0;
  transition: opacity 0.2s;
  color: white;
}

.image-thumbnail-wrapper:hover .expand-overlay {
  opacity: 1;
}

.expand-icon {
  width: 2rem;
  height: 2rem;
}

.expand-text {
  font-size: 0.875rem;
  font-weight: 600;
}

.image-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.modal-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  backdrop-filter: blur(10px);
}

.modal-content {
  position: relative;
  max-width: 90vw;
  max-height: 90vh;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-close {
  position: absolute;
  top: -3rem;
  right: 0;
  width: 2.5rem;
  height: 2.5rem;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 9999px;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  z-index: 2;
}

.modal-close:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
  transform: scale(1.1);
}

.modal-close svg {
  width: 1.25rem;
  height: 1.25rem;
}

.modal-image {
  max-width: 100%;
  max-height: 90vh;
  object-fit: contain;
  border-radius: 0.5rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
}

.modal-loading {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  color: white;
}

.loading-spinner {
  width: 3rem;
  height: 3rem;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 9999px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-content,
.modal-leave-active .modal-content {
  transition: transform 0.3s ease, opacity 0.3s ease;
}

.modal-enter-from .modal-content,
.modal-leave-to .modal-content {
  transform: scale(0.9);
  opacity: 0;
}

@media (max-width: 640px) {
  .word-card {
    padding: 1rem;
  }

  .word {
    font-size: 1.25rem;
  }

  .metrics {
    grid-template-columns: 1fr;
  }
}
</style>

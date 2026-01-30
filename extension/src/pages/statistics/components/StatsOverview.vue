<template>
  <div class="stats-overview">
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon stat-icon-words">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ statistics.totalWordsLearned }}</div>
          <div class="stat-label">Words Learned</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon-streak">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ statistics.currentStreak }}</div>
          <div class="stat-label">Day Streak</div>
          <div class="stat-sublabel">Longest: {{ statistics.longestStreak }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon-accuracy">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ formatPercentage(statistics.averageAccuracy) }}</div>
          <div class="stat-label">Average Accuracy</div>
          <div class="stat-sublabel">First try: {{ formatPercentage(statistics.firstTrySuccessRate) }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon stat-icon-tasks">
          <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ statistics.totalTasksCompleted }}</div>
          <div class="stat-label">Tasks Completed</div>
          <div class="stat-sublabel">Avg time: {{ formatTime(statistics.averageTimePerTask) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LearningStatistics } from '../../../types'

interface Props {
  statistics: LearningStatistics
}

defineProps<Props>()

function formatPercentage(value: number): string {
  return `${Math.round(value * 100)}%`
}

function formatTime(seconds: number): string {
  if (seconds < 60) {
    return `${seconds}s`
  }
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}m ${remainingSeconds}s`
}
</script>

<style scoped>
.stats-overview {
  width: 100%;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 1.5rem;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  transition: all 0.2s;
}

.dark .stat-card {
  background: #1f2937;
  border-color: #374151;
}

.stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.dark .stat-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.stat-icon {
  flex-shrink: 0;
  width: 4rem;
  height: 4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.75rem;
}

.stat-icon-words {
  background: #dbeafe;
  color: #2563eb;
}

.dark .stat-icon-words {
  background: #1e3a8a;
  color: #93c5fd;
}

.stat-icon-streak {
  background: #fef3c7;
  color: #d97706;
}

.dark .stat-icon-streak {
  background: #78350f;
  color: #fcd34d;
}

.stat-icon-accuracy {
  background: #d1fae5;
  color: #059669;
}

.dark .stat-icon-accuracy {
  background: #064e3b;
  color: #6ee7b7;
}

.stat-icon-tasks {
  background: #e9d5ff;
  color: #7c3aed;
}

.dark .stat-icon-tasks {
  background: #4c1d95;
  color: #c4b5fd;
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  line-height: 1;
  margin-bottom: 0.5rem;
}

.dark .stat-value {
  color: #f9fafb;
}

.stat-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.dark .stat-label {
  color: #9ca3af;
}

.stat-sublabel {
  font-size: 0.75rem;
  color: #9ca3af;
  margin-top: 0.25rem;
}

.dark .stat-sublabel {
  color: #6b7280;
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>

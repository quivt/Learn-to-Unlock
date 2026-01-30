<template>
  <div class="goal-setting">
    <h3 class="chart-title">Learning Goals</h3>
    <div class="goals-grid">
      <div class="goal-card">
        <div class="goal-header">
          <div class="goal-icon">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div class="goal-info">
            <div class="goal-label">Daily Goal</div>
            <div class="goal-value">{{ dailyProgress }}/{{ dailyGoal }} words</div>
          </div>
        </div>
        <div class="goal-progress">
          <div class="progress-bar">
            <div
              class="progress-fill"
              :style="{ width: `${dailyProgressPercent}%` }"
            ></div>
          </div>
          <div class="progress-text">{{ Math.round(dailyProgressPercent) }}%</div>
        </div>
        <div class="goal-controls">
          <input
            v-model.number="localDailyGoal"
            type="number"
            min="1"
            max="100"
            class="goal-input"
            @change="updateDailyGoal"
          />
          <button class="goal-button" @click="updateDailyGoal">Update</button>
        </div>
      </div>

      <div class="goal-card">
        <div class="goal-header">
          <div class="goal-icon">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div class="goal-info">
            <div class="goal-label">Weekly Goal</div>
            <div class="goal-value">{{ weeklyProgress }}/{{ weeklyGoal }} words</div>
          </div>
        </div>
        <div class="goal-progress">
          <div class="progress-bar">
            <div
              class="progress-fill"
              :style="{ width: `${weeklyProgressPercent}%` }"
            ></div>
          </div>
          <div class="progress-text">{{ Math.round(weeklyProgressPercent) }}%</div>
        </div>
        <div class="goal-controls">
          <input
            v-model.number="localWeeklyGoal"
            type="number"
            min="1"
            max="500"
            class="goal-input"
            @change="updateWeeklyGoal"
          />
          <button class="goal-button" @click="updateWeeklyGoal">Update</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { HistoryService } from '../../../services/HistoryService'

const dailyGoal = ref(10)
const weeklyGoal = ref(50)
const localDailyGoal = ref(10)
const localWeeklyGoal = ref(50)
const todayWords = ref(0)
const weekWords = ref(0)

async function getTodayWords(): Promise<number> {
  const entries = await HistoryService.getTodayEntries()
  const uniqueWords = new Set(entries.map((e) => e.word.toLowerCase()))
  return uniqueWords.size
}

async function getWeekWords(): Promise<number> {
  const entries = await HistoryService.getWeekEntries()
  const uniqueWords = new Set(entries.map((e) => e.word.toLowerCase()))
  return uniqueWords.size
}

async function loadGoals(): Promise<void> {
  try {
    const stored = localStorage.getItem('learningGoals')
    if (stored) {
      const goals = JSON.parse(stored)
      dailyGoal.value = goals.daily || 10
      weeklyGoal.value = goals.weekly || 50
      localDailyGoal.value = dailyGoal.value
      localWeeklyGoal.value = weeklyGoal.value
    }
  } catch (error) {
    console.error('[GoalSetting] Error loading goals:', error)
  }
}

function saveGoals(): void {
  try {
    localStorage.setItem(
      'learningGoals',
      JSON.stringify({
        daily: dailyGoal.value,
        weekly: weeklyGoal.value,
      })
    )
  } catch (error) {
    console.error('[GoalSetting] Error saving goals:', error)
  }
}

function updateDailyGoal(): void {
  if (localDailyGoal.value < 1) localDailyGoal.value = 1
  if (localDailyGoal.value > 100) localDailyGoal.value = 100
  dailyGoal.value = localDailyGoal.value
  saveGoals()
}

function updateWeeklyGoal(): void {
  if (localWeeklyGoal.value < 1) localWeeklyGoal.value = 1
  if (localWeeklyGoal.value > 500) localWeeklyGoal.value = 500
  weeklyGoal.value = localWeeklyGoal.value
  saveGoals()
}

const dailyProgress = computed(() => todayWords.value)
const weeklyProgress = computed(() => weekWords.value)

const dailyProgressPercent = computed(() => {
  if (dailyGoal.value === 0) return 0
  return Math.min(100, (dailyProgress.value / dailyGoal.value) * 100)
})

const weeklyProgressPercent = computed(() => {
  if (weeklyGoal.value === 0) return 0
  return Math.min(100, (weeklyProgress.value / weeklyGoal.value) * 100)
})

onMounted(async () => {
  await loadGoals()
  todayWords.value = await getTodayWords()
  weekWords.value = await getWeekWords()
})
</script>

<style scoped>
.goal-setting {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
}

.dark .goal-setting {
  background: #1f2937;
  border-color: #374151;
}

.chart-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 1.5rem;
}

.dark .chart-title {
  color: #f9fafb;
}

.goals-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.goal-card {
  padding: 1.5rem;
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}

.dark .goal-card {
  background: #111827;
  border-color: #374151;
}

.goal-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.goal-icon {
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #3b82f6;
  color: white;
  border-radius: 0.5rem;
}

.goal-info {
  flex: 1;
}

.goal-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.dark .goal-label {
  color: #9ca3af;
}

.goal-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
}

.dark .goal-value {
  color: #f9fafb;
}

.goal-progress {
  margin-bottom: 1rem;
}

.progress-bar {
  width: 100%;
  height: 0.75rem;
  background: #e5e7eb;
  border-radius: 0.375rem;
  overflow: hidden;
  margin-bottom: 0.5rem;
}

.dark .progress-bar {
  background: #374151;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6, #10b981);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
  text-align: right;
}

.dark .progress-text {
  color: #9ca3af;
}

.goal-controls {
  display: flex;
  gap: 0.5rem;
}

.goal-input {
  flex: 1;
  padding: 0.5rem 0.75rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  font-size: 0.875rem;
}

.dark .goal-input {
  background: #1f2937;
  border-color: #374151;
  color: #f9fafb;
}

.goal-button {
  padding: 0.5rem 1rem;
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.goal-button:hover {
  background: #2563eb;
}
</style>

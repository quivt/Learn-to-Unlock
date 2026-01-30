<template>
  <ErrorBoundary>
    <div class="statistics-page min-h-screen bg-gray-50 dark:bg-gray-900">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Learning Statistics
        </h1>
        <p class="text-gray-600 dark:text-gray-300">
          Track your progress and see how you're improving over time.
        </p>
      </div>

      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span class="ml-3 text-gray-600 dark:text-gray-300">Loading statistics...</span>
      </div>

      <div v-else class="space-y-6">
        <StatsOverview :statistics="statistics" />

        <div class="charts-grid">
          <ProgressChart :statistics="statistics" />

          <TopicDistribution :statistics="statistics" />
        </div>

        <AccuracyTrendChart />

        <GoalSetting />
      </div>
    </div>
    </div>
  </ErrorBoundary>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { StatisticsService } from '../../services/StatisticsService'
import { NotificationService } from '../../services/NotificationService'
import type { LearningStatistics } from '../../types'
import StatsOverview from './components/StatsOverview.vue'
import ProgressChart from './components/ProgressChart.vue'
import TopicDistribution from './components/TopicDistribution.vue'
import AccuracyTrendChart from './components/AccuracyTrendChart.vue'
import GoalSetting from './components/GoalSetting.vue'

const loading = ref(true)
const statistics = ref<LearningStatistics>({
  totalWordsLearned: 0,
  totalTasksCompleted: 0,
  currentStreak: 0,
  longestStreak: 0,
  averageAccuracy: 0,
  firstTrySuccessRate: 0,
  averageTimePerTask: 0,
  topicStats: {},
  difficultyStats: {
    beginner: { count: 0, accuracy: 0 },
    intermediate: { count: 0, accuracy: 0 },
    advanced: { count: 0, accuracy: 0 },
  },
  dailyActivity: [],
  lastUpdated: new Date().toISOString(),
})

async function loadStatistics() {
  try {
    loading.value = true
    statistics.value = await StatisticsService.getStatistics()
  } catch (error: any) {
    console.error('[Statistics Page] Error loading statistics:', error)
    NotificationService.error(
      'Unable to load statistics. Please try refreshing the page.',
      { duration: 5000 }
    )
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadStatistics()
})
</script>

<style scoped>
.statistics-page {
  width: 100%;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1.5rem;
}

@media (max-width: 768px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}
</style>

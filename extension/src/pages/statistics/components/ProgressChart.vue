<template>
  <div class="progress-chart">
    <div class="chart-header">
      <h3 class="chart-title">Learning Progress</h3>
      <div class="chart-controls">
        <button
          v-for="period in periods"
          :key="period.value"
          class="period-button"
          :class="{ 'period-button-active': selectedPeriod === period.value }"
          @click="selectedPeriod = period.value"
        >
          {{ period.label }}
        </button>
      </div>
    </div>
    <div class="chart-container">
      <canvas ref="chartCanvas"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import type { LearningStatistics } from '../../../types'

let Chart: any = null
let chartInstance: any = null

interface Props {
  statistics: LearningStatistics
}

const props = defineProps<Props>()

const chartCanvas = ref<HTMLCanvasElement | null>(null)
const selectedPeriod = ref<'day' | 'week' | 'month'>('day')

async function loadChartJS() {
  if (Chart) return Chart

  const chartModule = await import('chart.js')
  Chart = chartModule.Chart
  const {
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    LineController,
    Filler,
    Title,
    Tooltip,
    Legend,
  } = chartModule

  Chart.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    LineController,
    Filler,
    Title,
    Tooltip,
    Legend
  )

  return Chart
}

const periods = [
  { label: 'Daily', value: 'day' as const },
  { label: 'Weekly', value: 'week' as const },
  { label: 'Monthly', value: 'month' as const },
]

function processData() {
  const activity = props.statistics.dailyActivity

  if (selectedPeriod.value === 'day') {
    return activity.slice(-30)
  } else if (selectedPeriod.value === 'week') {
    const weeklyData: Record<string, { words: number; tasks: number }> = {}
    for (const day of activity) {
      const week = getWeekKey(day.date)
      if (!weeklyData[week]) {
        weeklyData[week] = { words: 0, tasks: 0 }
      }
      weeklyData[week].words += day.wordsLearned
      weeklyData[week].tasks += day.tasksCompleted
    }
    return Object.entries(weeklyData)
      .map(([week, data]) => ({
        date: week,
        wordsLearned: data.words,
        tasksCompleted: data.tasks,
      }))
      .slice(-12)
  } else {
    const monthlyData: Record<string, { words: number; tasks: number }> = {}
    for (const day of activity) {
      const month = day.date.substring(0, 7)
      if (!monthlyData[month]) {
        monthlyData[month] = { words: 0, tasks: 0 }
      }
      monthlyData[month].words += day.wordsLearned
      monthlyData[month].tasks += day.tasksCompleted
    }
    return Object.entries(monthlyData)
      .map(([month, data]) => ({
        date: month,
        wordsLearned: data.words,
        tasksCompleted: data.tasks,
      }))
      .slice(-12)
  }
}

function getWeekKey(dateStr: string): string {
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const week = getWeekNumber(date)
  return `${year}-W${week.toString().padStart(2, '0')}`
}

function getWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

async function updateChart() {
  if (!chartCanvas.value) return

  await loadChartJS()
  if (!Chart) return

  const ctx = chartCanvas.value.getContext('2d')
  if (!ctx) {
    console.warn("[ProgressChart] Failed to create chart: can't acquire 2D context")
    return
  }

  const processedData = processData()
  const labels = processedData.map((d) => d.date)
  const wordsData = processedData.map((d) => d.wordsLearned)
  const tasksData = processedData.map((d) => d.tasksCompleted)

  const config: any = {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Words Learned',
          data: wordsData,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true,
        },
        {
          label: 'Tasks Completed',
          data: tasksData,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
        },
        title: {
          display: false,
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
          },
        },
      },
    },
  }

  if (chartInstance) {
    chartInstance.destroy()
  }

  chartInstance = new Chart(ctx, config)
}

watch(selectedPeriod, () => {
  updateChart()
})

watch(() => props.statistics, () => {
  updateChart()
}, { deep: true })

onMounted(async () => {
  const chartRenderStart = performance.now()
  await updateChart()
  const chartRenderTime = performance.now() - chartRenderStart
  if (chartRenderTime > 200) {
    console.warn(`[ProgressChart] Chart render took ${chartRenderTime.toFixed(2)}ms (target: <200ms)`)
  } else {
    console.log(`[ProgressChart] Chart rendered in ${chartRenderTime.toFixed(2)}ms`)
  }
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})
</script>

<style scoped>
.progress-chart {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
}

.dark .progress-chart {
  background: #1f2937;
  border-color: #374151;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.chart-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #111827;
}

.dark .chart-title {
  color: #f9fafb;
}

.chart-controls {
  display: flex;
  gap: 0.5rem;
}

.period-button {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.dark .period-button {
  color: #9ca3af;
  background: #374151;
  border-color: #4b5563;
}

.period-button:hover {
  background: #e5e7eb;
  color: #111827;
}

.dark .period-button:hover {
  background: #4b5563;
  color: #f9fafb;
}

.period-button-active {
  background: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.dark .period-button-active {
  background: #2563eb;
  border-color: #2563eb;
}

.chart-container {
  position: relative;
  height: 300px;
}
</style>

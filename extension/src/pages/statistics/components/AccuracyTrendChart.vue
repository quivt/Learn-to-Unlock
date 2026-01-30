<template>
  <div class="accuracy-trend">
    <h3 class="chart-title">Accuracy Trend</h3>
    <div class="chart-container">
      <canvas ref="chartCanvas"></canvas>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { HistoryService } from '../../../services/HistoryService'
import type { HistoryEntry } from '../../../types'

let Chart: any = null
let chartInstance: any = null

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
    Title,
    Tooltip,
    Legend
  )

  return Chart
}

const chartCanvas = ref<HTMLCanvasElement | null>(null)
const entries = ref<HistoryEntry[]>([])

const accuracyTrend = computed(() => {
  if (entries.value.length === 0) return []

  const entriesByDate = new Map<string, HistoryEntry[]>()
  for (const entry of entries.value) {
    const date = entry.completedAt.split('T')[0]!
    if (!entriesByDate.has(date)) {
      entriesByDate.set(date, [])
    }
    entriesByDate.get(date)!.push(entry)
  }

  const trend: Array<{ date: string; accuracy: number }> = []
  for (const [date, dayEntries] of entriesByDate.entries()) {
    const totalAccuracy = dayEntries.reduce((sum, entry) => {
      const accuracy = entry.correctOnFirstTry
        ? 1
        : Math.max(0, 1 - (entry.attemptsRequired - 1) * 0.2)
      return sum + accuracy
    }, 0)
    const avgAccuracy = totalAccuracy / dayEntries.length
    trend.push({ date, accuracy: Math.round(avgAccuracy * 100) / 100 })
  }

  return trend.sort((a, b) => a.date.localeCompare(b.date)).slice(-30)
})

async function updateChart() {
  if (!chartCanvas.value) return

  await loadChartJS()
  if (!Chart) return

  const trend = accuracyTrend.value
  if (trend.length === 0) return

  const labels = trend.map((t) => t.date)
  const accuracyData = trend.map((t) => t.accuracy * 100)

  const movingAverage: number[] = []
  for (let i = 0; i < accuracyData.length; i++) {
    const start = Math.max(0, i - 6)
    const slice = accuracyData.slice(start, i + 1)
    const avg = slice.reduce((a, b) => a + b, 0) / slice.length
    movingAverage.push(avg)
  }

  const config: any = {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Daily Accuracy',
          data: accuracyData,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          pointRadius: 3,
          pointHoverRadius: 5,
        },
        {
          label: '7-Day Average',
          data: movingAverage,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          pointRadius: 0,
          borderWidth: 2,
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
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const value = context.parsed.y
              if (value === null || value === undefined) return `${context.dataset.label}: N/A`
              return `${context.dataset.label}: ${value.toFixed(1)}%`
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            callback: (value: any) => `${value}%`,
          },
        },
      },
    },
  }

  if (chartInstance) {
    chartInstance.destroy()
  }

  chartInstance = new Chart(chartCanvas.value, config)
}

watch(accuracyTrend, () => {
  updateChart()
}, { deep: true })

onMounted(async () => {
  entries.value = await HistoryService.getAllEntries()
  await updateChart()
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})
</script>

<style scoped>
.accuracy-trend {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
}

.dark .accuracy-trend {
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

.chart-container {
  position: relative;
  height: 300px;
}
</style>

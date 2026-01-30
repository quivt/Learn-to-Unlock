<template>
  <div class="topic-distribution">
    <h3 class="chart-title">Topic Distribution</h3>
    <div class="chart-container">
      <canvas ref="chartCanvas"></canvas>
    </div>
    <div class="topic-legend">
      <div
        v-for="(stat, topic) in statistics.topicStats"
        :key="topic"
        class="legend-item"
      >
        <div class="legend-color" :style="{ backgroundColor: getColorForTopic(topic) }"></div>
        <div class="legend-content">
          <div class="legend-topic">{{ topic }}</div>
          <div class="legend-stats">
            {{ stat.wordsLearned }} words · {{ stat.tasksCompleted }} tasks
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import type { LearningStatistics } from '../../../types'

let Chart: any = null
let chartInstance: any = null

async function loadChartJS() {
  if (Chart) return Chart

  const chartModule = await import('chart.js')
  Chart = chartModule.Chart
  const { ArcElement, PieController, Tooltip, Legend } = chartModule

  Chart.register(PieController, ArcElement, Tooltip, Legend)

  return Chart
}

interface Props {
  statistics: LearningStatistics
}

const props = defineProps<Props>()

const chartCanvas = ref<HTMLCanvasElement | null>(null)

function getColorForTopic(topic: string): string {
  const colors = [
    '#3b82f6', // blue
    '#10b981', // green
    '#f59e0b', // amber
    '#ef4444', // red
    '#8b5cf6', // purple
    '#ec4899', // pink
    '#06b6d4', // cyan
    '#84cc16', // lime
  ]
  const index = topic.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return colors[index % colors.length]!
}

async function updateChart() {
  if (!chartCanvas.value) return

  await loadChartJS()
  if (!Chart) return

  const topicStats = props.statistics.topicStats
  const topics = Object.keys(topicStats)
  const data = topics.map((topic) => topicStats[topic]!.wordsLearned)
  const labels = topics
  const colors = topics.map((topic) => getColorForTopic(topic))

  const config: any = {
    type: 'pie',
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: colors,
          borderColor: '#ffffff',
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: (context: any) => {
              const topic = topics[context.dataIndex]!
              const stat = topicStats[topic]!
              return `${context.label}: ${stat.wordsLearned} words (${stat.tasksCompleted} tasks)`
            },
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

watch(() => props.statistics, () => {
  updateChart()
}, { deep: true })

onMounted(async () => {
  await updateChart()
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy()
  }
})
</script>

<style scoped>
.topic-distribution {
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.75rem;
  padding: 1.5rem;
}

.dark .topic-distribution {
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
  margin-bottom: 1.5rem;
}

.topic-legend {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.legend-color {
  width: 1rem;
  height: 1rem;
  border-radius: 0.25rem;
  flex-shrink: 0;
}

.legend-content {
  flex: 1;
}

.legend-topic {
  font-weight: 500;
  color: #111827;
  font-size: 0.875rem;
}

.dark .legend-topic {
  color: #f9fafb;
}

.legend-stats {
  font-size: 0.75rem;
  color: #6b7280;
  margin-top: 0.125rem;
}

.dark .legend-stats {
  color: #9ca3af;
}
</style>

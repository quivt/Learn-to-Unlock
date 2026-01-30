<template>
  <div class="history-list">
    <div v-if="topicDistribution.length > 0" class="topic-distribution mb-6">
      <h3 class="distribution-title">Topic Distribution</h3>
      <div class="distribution-badges">
        <button
          v-for="dist in topicDistribution"
          :key="dist.topic"
          class="distribution-badge"
          :class="{ 'distribution-badge-active': selectedTopicFilter === dist.topic }"
          @click="toggleTopicFilter(dist.topic)"
        >
          <span class="badge-name">{{ dist.topicName }}</span>
          <span class="badge-count">{{ dist.count }}</span>
        </button>
      </div>
    </div>

    <div class="filters-section mb-6">
      <div class="filter-group">
        <label for="topic-filter" class="filter-label">
          <svg class="filter-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Filter by Topic
        </label>
        <select
          id="topic-filter"
          v-model="selectedTopicFilter"
          class="filter-select"
        >
          <option value="">All Topics</option>
          <option
            v-for="dist in topicDistribution"
            :key="dist.topic"
            :value="dist.topic"
          >
            {{ dist.topicName }} ({{ dist.count }})
          </option>
        </select>
      </div>
      <div v-if="selectedTopicFilter" class="filter-clear">
        <button
          @click="clearTopicFilter"
          class="clear-filter-btn"
        >
          Clear Filter
        </button>
      </div>
      
      <div class="export-section">
        <div class="export-label">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Export Data
        </div>
        <div class="export-buttons">
          <button
            @click="exportData('json')"
            :disabled="exporting"
            class="export-btn export-btn-json"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export JSON
          </button>
          <button
            @click="exportData('csv')"
            :disabled="exporting"
            class="export-btn export-btn-csv"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export CSV
          </button>
        </div>
      </div>
    </div>

    <div v-if="exportSuccess" class="export-message export-message-success">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
      <span>Export successful! File downloaded.</span>
    </div>
    <div v-if="exportError" class="export-message export-message-error">
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>{{ exportError }}</span>
    </div>

    <div class="stats-grid mb-8">
      <div class="stat-card">
        <div class="stat-icon bg-blue-100 text-blue-600">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <div>
          <div class="stat-label">Total Words</div>
          <div class="stat-value">{{ uniqueWordsCount }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon bg-green-100 text-green-600">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <div class="stat-label">Tasks Completed</div>
          <div class="stat-value">{{ filteredTotal }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon bg-purple-100 text-purple-600">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </div>
        <div>
          <div class="stat-label">First Try Success</div>
          <div class="stat-value">{{ firstTrySuccessRate }}%</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon bg-amber-100 text-amber-600">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <div class="stat-label">Avg. Time</div>
          <div class="stat-value">{{ avgTimePerTask }}s</div>
        </div>
      </div>
    </div>

    <div v-if="paginatedEntries.length === 0" class="empty-state">
      <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
      <h3 class="text-lg font-semibold text-gray-900 mb-2">
        {{ selectedTopicFilter ? 'No history for selected topic' : 'No learning history yet' }}
      </h3>
      <p class="text-gray-500">
        {{ selectedTopicFilter ? 'Try selecting a different topic or clear the filter.' : 'Complete vocabulary tasks to see them here!' }}
      </p>
    </div>

    <div 
      v-else-if="sortedEntries.length > 500"
      ref="scrollContainer"
      class="word-cards-grid virtual-scroll-container"
      @scroll="handleScroll"
    >
      <div :style="{ height: `${totalHeight}px`, position: 'relative' }">
        <div :style="{ transform: `translateY(${offsetY}px)` }">
          <WordCard
            v-for="entry in visibleEntries"
            :key="entry.id || entry.wordId"
            :entry="entry"
          />
        </div>
      </div>
    </div>
    <div v-else class="word-cards-grid">
      <WordCard
        v-for="entry in paginatedEntries"
        :key="entry.id"
        :entry="entry"
      />
    </div>

    <div v-if="totalPages > 1" class="pagination">
      <button
        class="pagination-btn"
        :disabled="currentPage === 0"
        @click="goToPage(currentPage - 1)"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Previous
      </button>

      <div class="pagination-info">
        <span class="font-semibold">{{ currentPage + 1 }}</span>
        <span class="text-gray-500">of</span>
        <span class="font-semibold">{{ totalPages }}</span>
      </div>

      <button
        class="pagination-btn"
        :disabled="currentPage >= totalPages - 1"
        @click="goToPage(currentPage + 1)"
      >
        Next
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import WordCard from './WordCard.vue'
import { ExportService } from '../../../services/ExportService'
import { calculateVirtualScroll } from '../../../utils/virtualScroll'
import type { HistoryEntry } from '../../../types/history'

interface Props {
  entries: HistoryEntry[]
  total: number
  currentPage: number
  pageSize: number
}

interface Emits {
  (e: 'page-change', page: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// Topic filter state
const selectedTopicFilter = ref<string>('')

// Export state
const exporting = ref(false)
const exportError = ref<string | null>(null)
const exportSuccess = ref(false)

/**
 * Calculate topic distribution summary
 */
const topicDistribution = computed(() => {
  const distribution = new Map<string, { topicName: string; count: number }>()
  
  props.entries.forEach((entry) => {
    const existing = distribution.get(entry.topic)
    if (existing) {
      existing.count++
    } else {
      distribution.set(entry.topic, {
        topicName: entry.topicName,
        count: 1,
      })
    }
  })
  
  return Array.from(distribution.entries())
    .map(([topic, data]) => ({
      topic,
      topicName: data.topicName,
      count: data.count,
    }))
    .sort((a, b) => b.count - a.count) // Sort by count descending
})

/**
 * Client-side filtering by selected topic
 */
const filteredEntries = computed(() => {
  let entries = [...props.entries]
  
  // Filter by topic if selected
  if (selectedTopicFilter.value) {
    entries = entries.filter((entry) => entry.topic === selectedTopicFilter.value)
  }
  
  return entries
})

/**
 * Chronological sorting (newest first) on filtered entries
 */
const sortedEntries = computed(() => {
  return filteredEntries.value.sort((a, b) => {
    return new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  })
})

/**
 * Toggle topic filter
 */
function toggleTopicFilter(topic: string) {
  if (selectedTopicFilter.value === topic) {
    selectedTopicFilter.value = ''
  } else {
    selectedTopicFilter.value = topic
  }
}

/**
 * Clear topic filter
 */
function clearTopicFilter() {
  selectedTopicFilter.value = ''
}

/**
 * Export data in selected format
 */
async function exportData(format: 'json' | 'csv') {
  try {
    exporting.value = true
    exportError.value = null
    exportSuccess.value = false

    if (format === 'json') {
      await ExportService.exportAndDownloadJSON()
    } else {
      await ExportService.exportAndDownloadCSV()
    }

    exportSuccess.value = true
    setTimeout(() => {
      exportSuccess.value = false
    }, 3000)
  } catch (error) {
    console.error('[HistoryList] Error exporting data:', error)
    exportError.value = `Failed to export ${format.toUpperCase()} data. Please try again.`
    setTimeout(() => {
      exportError.value = null
    }, 5000)
  } finally {
    exporting.value = false
  }
}

/**
 * Pagination - paginated entries (50 items per page)
 */
const paginatedEntries = computed(() => {
  const start = props.currentPage * props.pageSize
  const end = start + props.pageSize
  return sortedEntries.value.slice(start, end)
})

const totalPages = computed(() => {
  return Math.ceil(filteredTotal.value / props.pageSize)
})

/**
 * Statistics calculations (based on filtered entries)
 */
const uniqueWordsCount = computed(() => {
  const uniqueWords = new Set(filteredEntries.value.map(e => e.wordId))
  return uniqueWords.size
})

const firstTrySuccessRate = computed(() => {
  if (filteredEntries.value.length === 0) return 0
  const firstTryCount = filteredEntries.value.filter(e => e.correctOnFirstTry).length
  return Math.round((firstTryCount / filteredEntries.value.length) * 100)
})

const avgTimePerTask = computed(() => {
  if (filteredEntries.value.length === 0) return 0
  const totalTime = filteredEntries.value.reduce((sum, e) => sum + e.timeSpent, 0)
  return Math.round(totalTime / filteredEntries.value.length)
})

// Update total to reflect filtered entries
const filteredTotal = computed(() => filteredEntries.value.length)

// Virtual scrolling state
const scrollTop = ref(0)
const ITEM_HEIGHT = 200 // Approximate height of WordCard component
const CONTAINER_HEIGHT = 600 // Approximate visible container height

const virtualScrollResult = computed(() => {
  if (sortedEntries.value.length <= 500) {
    return {
      startIndex: 0,
      endIndex: sortedEntries.value.length - 1,
      totalHeight: sortedEntries.value.length * ITEM_HEIGHT,
      offsetY: 0,
      visibleItems: sortedEntries.value.map((_, i) => i),
    }
  }
  return calculateVirtualScroll(scrollTop.value, sortedEntries.value.length, {
    itemHeight: ITEM_HEIGHT,
    containerHeight: CONTAINER_HEIGHT,
    overscan: 3,
  })
})

const visibleIndices = computed(() => virtualScrollResult.value.visibleItems)
const totalHeight = computed(() => virtualScrollResult.value.totalHeight)
const offsetY = computed(() => virtualScrollResult.value.offsetY)

// Filter visible entries to only include valid ones
const visibleEntries = computed(() => {
  return visibleIndices.value
    .map((index) => sortedEntries.value[index])
    .filter((entry): entry is HistoryEntry => entry !== undefined)
})

/**
 * Handle scroll event for virtual scrolling
 */
function handleScroll(event: Event) {
  const target = event.target as HTMLElement
  scrollTop.value = target.scrollTop
}

/**
 * Navigate to page
 */
function goToPage(page: number) {
  if (page < 0 || page >= totalPages.value) return
  emit('page-change', page)
}
</script>

<style scoped>
.history-list {
  width: 100%;
}

/* Stats grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 0.75rem;
}

.stat-label {
  font-size: 0.875rem;
  color: #6b7280;
  margin-bottom: 0.25rem;
}

.stat-value {
  font-size: 1.875rem;
  font-weight: 700;
  color: #111827;
}

/* Empty state */
.empty-state {
  background: white;
  border-radius: 0.75rem;
  padding: 4rem 2rem;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

/* Word cards grid */
.word-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

/* Virtual scrolling styles */
.virtual-scroll-container {
  overflow-y: auto;
  max-height: 600px;
}

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 3rem;
}

.pagination-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination-btn:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #3b82f6;
  color: #3b82f6;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 0.875rem;
}

/* Topic distribution summary */
.topic-distribution {
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.distribution-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 1rem;
}

.distribution-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.distribution-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: #f3f4f6;
  border: 2px solid transparent;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
}

.distribution-badge:hover {
  background: #e5e7eb;
  border-color: #3b82f6;
}

.distribution-badge-active {
  background: #eff6ff;
  border-color: #3b82f6;
  color: #1e40af;
}

.badge-name {
  font-weight: 600;
}

.badge-count {
  padding: 0.125rem 0.5rem;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
}

.distribution-badge-active .badge-count {
  background: rgba(30, 64, 175, 0.2);
  color: #1e40af;
}

/* T103: Filters section */
.filters-section {
  display: flex;
  align-items: flex-end;
  gap: 1rem;
  background: white;
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.filter-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.filter-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
}

.filter-icon {
  width: 1rem;
  height: 1rem;
  color: #6b7280;
}

.filter-select {
  padding: 0.625rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  color: #374151;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-select:hover {
  border-color: #3b82f6;
}

.filter-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.filter-clear {
  flex-shrink: 0;
}

.clear-filter-btn {
  padding: 0.625rem 1rem;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  cursor: pointer;
  transition: all 0.2s;
}

.clear-filter-btn:hover {
  background: #e5e7eb;
  border-color: #3b82f6;
  color: #3b82f6;
}

/* Export section */
.export-section {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.export-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
}

.export-buttons {
  display: flex;
  gap: 0.5rem;
}

.export-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
  color: #374151;
}

.export-btn:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #3b82f6;
  color: #3b82f6;
}

.export-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.export-btn-json {
  border-color: #3b82f6;
  color: #3b82f6;
}

.export-btn-json:hover:not(:disabled) {
  background: #eff6ff;
}

.export-btn-csv {
  border-color: #10b981;
  color: #10b981;
}

.export-btn-csv:hover:not(:disabled) {
  background: #f0fdf4;
}

.export-message {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  font-size: 0.875rem;
}

.export-message-success {
  background: #f0fdf4;
  border: 1px solid #22c55e;
  color: #166534;
}

.export-message-error {
  background: #fef2f2;
  border: 1px solid #ef4444;
  color: #991b1b;
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .word-cards-grid {
    grid-template-columns: 1fr;
  }

  .filters-section {
    flex-direction: column;
    align-items: stretch;
  }

  .distribution-badges {
    gap: 0.5rem;
  }
}
</style>

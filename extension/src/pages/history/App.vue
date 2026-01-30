<template>
  <ErrorBoundary>
    <div class="history-page min-h-screen bg-gray-50">
    <header class="bg-white shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Learning History</h1>
            <p class="mt-1 text-sm text-gray-500">
              Review your vocabulary learning journey
            </p>
          </div>
          <button
            class="btn btn-primary"
            @click="refreshHistory"
          >
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div v-if="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>

      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-red-800">{{ error }}</p>
      </div>

      <HistoryList
        v-else
        :entries="entries"
        :total="total"
        :current-page="currentPage"
        :page-size="pageSize"
        @page-change="handlePageChange"
      />
    </main>
    </div>
  </ErrorBoundary>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import HistoryList from './components/HistoryList.vue'
import { HistoryService } from '../../services/HistoryService'
import { NotificationService } from '../../services/NotificationService'
import type { HistoryEntry } from '../../types/history'

const loading = ref(true)
const error = ref<string | null>(null)
const entries = ref<HistoryEntry[]>([])
const total = ref(0)
const currentPage = ref(0)
const pageSize = 50

async function loadHistory() {
  try {
    loading.value = true
    error.value = null

    const allEntries = await HistoryService.getAllEntries()
    entries.value = allEntries
    total.value = allEntries.length

  } catch (err) {
    error.value = 'Failed to load learning history. Please try again.'
    NotificationService.error('Unable to load learning history. Please try refreshing the page.', { duration: 5000 })
  } finally {
    loading.value = false
  }
}

function handlePageChange(page: number) {
  currentPage.value = page
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function refreshHistory() {
  await loadHistory()
}

onMounted(() => {
  loadHistory()
})
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  padding: 0.625rem 1.25rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  outline: none;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}
</style>

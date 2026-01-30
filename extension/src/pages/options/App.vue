<template>
  <div class="options-page min-h-screen bg-gray-50 dark:bg-gray-900">
    <a href="#main-content" class="skip-link">Skip to main content</a>
    
    <header class="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700" role="banner">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-16">
          <div class="flex items-center">
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
              Learn to Unlock
            </h1>
            <span class="ml-3 px-2 py-1 text-xs font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 rounded">
              Settings
            </span>
          </div>
          <div class="flex items-center gap-4">
            <DarkModeToggle />
            
            <div class="flex items-center gap-3">
              <span class="text-sm font-medium text-gray-700 dark:text-gray-300">
                {{ isEnabled ? 'Enabled' : 'Disabled' }}
              </span>
              <label class="toggle-switch" :aria-label="`Extension is ${isEnabled ? 'enabled' : 'disabled'}`">
                <input
                  type="checkbox"
                  v-model="isEnabled"
                  @change="handleToggleChange"
                  class="sr-only"
                  :aria-label="`Toggle extension ${isEnabled ? 'off' : 'on'}`"
                />
                <span class="toggle-slider" :class="{ 'toggle-slider-active': isEnabled }" aria-hidden="true"></span>
              </label>
            </div>
            <a
              href="#"
              @click.prevent="openHistory"
              class="text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white flex items-center gap-2"
              aria-label="Open learning history page"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              History
            </a>
            <a
              href="#"
              @click.prevent="openStatistics"
              class="text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white flex items-center gap-2"
              aria-label="Open statistics dashboard"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Statistics
            </a>
          </div>
        </div>
      </div>
    </header>

    <main id="main-content" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" role="main">
      <div class="flex flex-col lg:flex-row gap-8">
        <aside class="w-full lg:w-64 flex-shrink-0" aria-label="Navigation">
          <nav class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4" role="navigation" aria-label="Settings navigation">
            <ul class="space-y-2" role="list">
              <li>
                <router-link
                  to="/"
                  class="nav-link"
                  :class="{ 'nav-link-active': $route.name === 'home' }"
                  aria-label="Overview page"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                  </svg>
                  <span>Overview</span>
                </router-link>
              </li>
              <li>
                <router-link
                  to="/trigger"
                  class="nav-link"
                  :class="{ 'nav-link-active': $route.name === 'trigger' }"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Trigger Settings</span>
                </router-link>
              </li>
              <li>
                <router-link
                  to="/topics"
                  class="nav-link"
                  :class="{ 'nav-link-active': $route.name === 'topics' }"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <span>Topics</span>
                </router-link>
              </li>
              <li>
                <router-link
                  to="/whitelist"
                  class="nav-link"
                  :class="{ 'nav-link-active': $route.name === 'whitelist' }"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>Whitelist</span>
                </router-link>
              </li>
              <li>
                <router-link
                  to="/about"
                  class="nav-link"
                  :class="{ 'nav-link-active': $route.name === 'about' }"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>About</span>
                </router-link>
              </li>
            </ul>
          </nav>
        </aside>

        <div class="flex-1 min-w-0">
          <ErrorBoundary>
            <router-view v-slot="{ Component }">
              <transition name="fade" mode="out-in">
                <component :is="Component" />
              </transition>
            </router-view>
          </ErrorBoundary>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import browser from 'webextension-polyfill'
import { SettingsService } from '../../services/SettingsService'
import { DarkModeService } from '../../services/DarkModeService'
import { OfflineService } from '../../services/OfflineService'
import DarkModeToggle from './components/DarkModeToggle.vue'
import ErrorBoundary from '../../components/ErrorBoundary.vue'

const isEnabled = ref(true)
const saving = ref(false)

async function loadEnabledState() {
  try {
    isEnabled.value = await SettingsService.isEnabled()
  } catch (error) {
    console.error('[Options App] Error loading enabled state:', error)
  }
}

async function handleToggleChange() {
  try {
    saving.value = true
    const success = await SettingsService.updateSettings({
      enabled: isEnabled.value,
    })

    if (success) {
      await updateIconBadge(isEnabled.value)
      console.log('[Options App] Extension', isEnabled.value ? 'enabled' : 'disabled')
    } else {
      await loadEnabledState()
      console.error('[Options App] Failed to update enabled state')
    }
  } catch (error) {
    console.error('[Options App] Error updating enabled state:', error)
    await loadEnabledState()
  } finally {
    saving.value = false
  }
}

async function updateIconBadge(enabled: boolean) {
  try {
    if (enabled) {
      await browser.action.setBadgeText({ text: '' })
      await browser.action.setBadgeBackgroundColor({ color: '#3b82f6' })
    } else {
      await browser.action.setBadgeText({ text: 'OFF' })
      await browser.action.setBadgeBackgroundColor({ color: '#ef4444' })
    }
  } catch (error) {
    console.error('[Options App] Error updating icon badge:', error)
  }
}

function openHistory() {
  browser.tabs.create({
    url: browser.runtime.getURL('src/pages/history/index.html'),
  })
}

function openStatistics() {
  browser.tabs.create({
    url: browser.runtime.getURL('src/pages/statistics/index.html'),
  })
}

onMounted(() => {
  loadEnabledState()
  
  DarkModeService.initialize()
  
  OfflineService.initialize()
  
  SettingsService.onSettingsChanged((settings) => {
    if (settings.enabled !== undefined) {
      isEnabled.value = settings.enabled
      updateIconBadge(settings.enabled)
    }
  })
})
</script>

<style scoped>
.skip-link {
  position: absolute;
  top: -100px;
  left: 0;
  background: #3b82f6;
  color: white;
  padding: 0.75rem 1rem;
  text-decoration: none;
  border-radius: 0.5rem;
  z-index: 10000;
  font-weight: 600;
  transition: top 0.2s;
}

.skip-link:focus {
  top: 1rem;
  left: 1rem;
  outline: 3px solid #ffffff;
  outline-offset: 2px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  color: #6b7280;
  border-radius: 0.5rem;
  transition: all 0.2s;
  font-weight: 500;
  text-decoration: none;
  outline: none;
}

.nav-link:focus-visible {
  outline: 3px solid #3b82f6;
  outline-offset: 2px;
}

.nav-link:hover {
  background: #f3f4f6;
  color: #111827;
}

.dark .nav-link:hover {
  background: #374151;
  color: #f9fafb;
}

.nav-link-active {
  background: #eff6ff;
  color: #2563eb;
  font-weight: 600;
}

.dark .nav-link-active {
  background: #1e3a8a;
  color: #93c5fd;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 3.5rem;
  height: 2rem;
  cursor: pointer;
}

.toggle-slider {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #d1d5db;
  border-radius: 2rem;
  transition: all 0.3s;
}

.dark .toggle-slider {
  background: #4b5563;
}

.toggle-slider::before {
  content: '';
  position: absolute;
  height: 1.5rem;
  width: 1.5rem;
  left: 0.25rem;
  bottom: 0.25rem;
  background: white;
  border-radius: 50%;
  transition: all 0.3s;
}

.toggle-slider-active {
  background: #3b82f6;
}

.toggle-slider-active::before {
  transform: translateX(1.5rem);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

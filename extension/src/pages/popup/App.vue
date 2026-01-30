<template>
  <div class="popup-container">
    <div class="popup-header">
      <h1 class="popup-title">Learn to Unlock</h1>
      <div class="popup-toggle-group">
        <label class="toggle-switch">
          <input
            type="checkbox"
            v-model="isEnabled"
            @change="handleToggleChange"
            :disabled="saving"
            class="sr-only"
          />
          <span class="toggle-slider" :class="{ 'toggle-slider-active': isEnabled }"></span>
        </label>
      </div>
    </div>

    <div class="popup-content">
      <div v-if="currentUrl" class="current-site">
        <div class="site-label">Current Site</div>
        <div class="site-url" :title="currentUrl">{{ displayUrl }}</div>
      </div>

      <div v-else class="current-site">
        <div class="site-label">Unable to get current site</div>
      </div>

      <button
        v-if="currentUrl && !isWhitelisted"
        type="button"
        class="btn btn-primary btn-full"
        @click="whitelistCurrentSite"
        :disabled="saving"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
        Whitelist this site
      </button>

      <div v-if="currentUrl && isWhitelisted" class="whitelisted-message">
        <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>This site is whitelisted</span>
      </div>

      <div v-if="showSuccess" class="success-message">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        <span>{{ successMessage }}</span>
      </div>

      <div v-if="errorMessage" class="error-message">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{{ errorMessage }}</span>
      </div>

      <div class="quick-actions">
        <a
          href="#"
          @click.prevent="openSettings"
          class="quick-action-link"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Settings
        </a>
        <a
          href="#"
          @click.prevent="openHistory"
          class="quick-action-link"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          History
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import browser from 'webextension-polyfill'
import { SettingsService } from '../../services/SettingsService'
import { WhitelistService } from '../../background/services/WhitelistService'

const currentUrl = ref<string | null>(null)
const displayUrl = ref<string>('')
const isWhitelisted = ref(false)
const isEnabled = ref(true)
const saving = ref(false)
const showSuccess = ref(false)
const successMessage = ref('')
const errorMessage = ref<string | null>(null)

async function getCurrentTabUrl() {
  try {
    const tabs = await browser.tabs.query({ active: true, currentWindow: true })
    if (tabs[0]?.url) {
      currentUrl.value = tabs[0].url
      
      try {
        const urlObj = new URL(tabs[0].url)
        displayUrl.value = urlObj.hostname
      } catch {
        displayUrl.value = tabs[0].url
      }

      isWhitelisted.value = await WhitelistService.isUrlWhitelisted(tabs[0].url)
    } else {
      currentUrl.value = null
      displayUrl.value = ''
    }
  } catch (error) {
    console.error('[Popup] Error getting current tab URL:', error)
    errorMessage.value = 'Failed to get current site URL'
  }
}

async function whitelistCurrentSite() {
  if (!currentUrl.value) {
    errorMessage.value = 'No URL available'
    return
  }

  try {
    saving.value = true
    errorMessage.value = null
    showSuccess.value = false

    const settings = await SettingsService.getSettings()
    const whitelist = [...(settings.whitelist || [])]

    const domain = WhitelistService.extractDomain(currentUrl.value)
    if (!domain) {
      errorMessage.value = 'Invalid URL format'
      return
    }

    const pattern = WhitelistService.generateWildcardPattern(domain)

    if (whitelist.includes(pattern)) {
      isWhitelisted.value = true
      return
    }

    whitelist.push(pattern)

    const success = await SettingsService.updateSettings({ whitelist })

    if (success) {
      isWhitelisted.value = true
      showSuccess.value = true
      successMessage.value = `Added ${domain} to whitelist`
      
      setTimeout(() => {
        showSuccess.value = false
      }, 3000)
    } else {
      errorMessage.value = 'Failed to save whitelist'
    }
  } catch (error) {
    console.error('[Popup] Error whitelisting site:', error)
    errorMessage.value = 'An error occurred while whitelisting the site'
  } finally {
    saving.value = false
  }
}

async function checkEnabled() {
  try {
    isEnabled.value = await SettingsService.isEnabled()
  } catch (error) {
    console.error('[Popup] Error checking enabled status:', error)
  }
}

async function handleToggleChange() {
  try {
    saving.value = true
    errorMessage.value = null

    const success = await SettingsService.updateSettings({
      enabled: isEnabled.value,
    })

    if (success) {
      await updateIconBadge(isEnabled.value)
      console.log('[Popup] Extension', isEnabled.value ? 'enabled' : 'disabled')
    } else {
      await checkEnabled()
      errorMessage.value = 'Failed to update extension state'
    }
  } catch (error) {
    console.error('[Popup] Error updating enabled state:', error)
    await checkEnabled()
    errorMessage.value = 'An error occurred while updating extension state'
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
    console.error('[Popup] Error updating icon badge:', error)
  }
}

function openSettings() {
  browser.runtime.openOptionsPage()
  window.close()
}

function openHistory() {
  browser.tabs.create({
    url: browser.runtime.getURL('src/pages/history/index.html'),
  })
  window.close()
}

onMounted(async () => {
  await Promise.all([
    getCurrentTabUrl(),
    checkEnabled(),
  ])
  
  await updateIconBadge(isEnabled.value)
  
  SettingsService.onSettingsChanged((settings) => {
    if (settings.enabled !== undefined) {
      isEnabled.value = settings.enabled
      updateIconBadge(settings.enabled)
    }
  })
})
</script>

<style scoped>
.popup-container {
  width: 320px;
  min-height: 200px;
  background: white;
}

.dark .popup-container {
  background: #1f2937;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.dark .popup-header {
  border-bottom-color: #374151;
}

.popup-title {
  font-size: 1.125rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.dark .popup-title {
  color: #f9fafb;
}

.popup-toggle-group {
  display: flex;
  align-items: center;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 3rem;
  height: 1.75rem;
  cursor: pointer;
}

.toggle-slider {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #d1d5db;
  border-radius: 1.75rem;
  transition: all 0.3s;
}

.dark .toggle-slider {
  background: #4b5563;
}

.toggle-slider::before {
  content: '';
  position: absolute;
  height: 1.25rem;
  width: 1.25rem;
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
  transform: translateX(1.25rem);
}

.toggle-switch:has(input:disabled) {
  opacity: 0.5;
  cursor: not-allowed;
}

.popup-content {
  padding: 1rem;
}

.current-site {
  margin-bottom: 1rem;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 0.5rem;
  border: 1px solid #e5e7eb;
}

.dark .current-site {
  background: #111827;
  border-color: #374151;
}

.site-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.25rem;
}

.dark .site-label {
  color: #9ca3af;
}

.site-url {
  font-size: 0.875rem;
  color: #111827;
  word-break: break-all;
  font-family: monospace;
}

.dark .site-url {
  color: #f9fafb;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  outline: none;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}

.btn-full {
  width: 100%;
}

.whitelisted-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f0fdf4;
  border: 1px solid #22c55e;
  border-radius: 0.5rem;
  color: #166534;
  font-size: 0.875rem;
}

.dark .whitelisted-message {
  background: #1a2e1a;
  border-color: #22c55e;
  color: #86efac;
}

.success-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #f0fdf4;
  border: 1px solid #22c55e;
  border-radius: 0.5rem;
  color: #166534;
  font-size: 0.875rem;
  margin-top: 0.75rem;
}

.dark .success-message {
  background: #1a2e1a;
  border-color: #22c55e;
  color: #86efac;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: #fef2f2;
  border: 1px solid #ef4444;
  border-radius: 0.5rem;
  color: #991b1b;
  font-size: 0.875rem;
  margin-top: 0.75rem;
}

.dark .error-message {
  background: #2e1a1a;
  border-color: #ef4444;
  color: #fca5a5;
}

.quick-actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.dark .quick-actions {
  border-top-color: #374151;
}

.quick-action-link {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
  text-decoration: none;
  border-radius: 0.375rem;
  transition: all 0.2s;
}

.dark .quick-action-link {
  color: #9ca3af;
}

.quick-action-link:hover {
  background: #f3f4f6;
  color: #111827;
}

.dark .quick-action-link:hover {
  background: #374151;
  color: #f9fafb;
}
</style>

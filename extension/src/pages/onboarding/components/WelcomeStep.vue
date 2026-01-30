<template>
  <div class="welcome-step">
    <div class="welcome-icon">
      <svg class="w-20 h-20 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    </div>
    <h2 class="welcome-title">Welcome to Learn to Unlock!</h2>
    <p class="welcome-description">
      Learn vocabulary while you browse the web. Complete quick tasks to unlock websites and expand your language skills.
    </p>
    
    <div class="features-list">
      <div class="feature-item">
        <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        <div>
          <div class="feature-title">Learn While Browsing</div>
          <div class="feature-desc">Vocabulary tasks appear naturally as you browse</div>
        </div>
      </div>
      <div class="feature-item">
        <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        <div>
          <div class="feature-title">Multiple Topics</div>
          <div class="feature-desc">Choose from various vocabulary topics</div>
        </div>
      </div>
      <div class="feature-item">
        <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        <div>
          <div class="feature-title">Track Progress</div>
          <div class="feature-desc">Monitor your learning statistics and streaks</div>
        </div>
      </div>
      <div class="feature-item">
        <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
        <div>
          <div class="feature-title">Flexible Schedule</div>
          <div class="feature-desc">Set active hours and whitelist sites</div>
        </div>
      </div>
      <div class="feature-item">
        <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
        </svg>
        <div>
          <div class="feature-title">Bilingual Descriptions</div>
          <div class="feature-desc">Choose English, Vietnamese, or both for vocabulary definitions</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.welcome-step {
  text-align: center;
  padding: 2rem 0;
}

.welcome-icon {
  margin-bottom: 2rem;
  display: flex;
  justify-content: center;
}

.welcome-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 1rem;
}

.dark .welcome-title {
  color: #f9fafb;
}

.welcome-description {
  font-size: 1.125rem;
  color: #6b7280;
  margin-bottom: 2rem;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.dark .welcome-description {
  color: #9ca3af;
}

.features-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
  text-align: left;
}

.feature-item {
  display: flex;
  gap: 1rem;
  padding: 1.5rem;
  background: #f9fafb;
  border-radius: 0.75rem;
  border: 1px solid #e5e7eb;
}

.dark .feature-item {
  background: #1f2937;
  border-color: #374151;
}

.feature-title {
  font-weight: 600;
  color: #111827;
  margin-bottom: 0.25rem;
}

.dark .feature-title {
  color: #f9fafb;
}

.feature-desc {
  font-size: 0.875rem;
  color: #6b7280;
}

.dark .feature-desc {
  color: #9ca3af;
}
</style>

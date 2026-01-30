<template>
  <div class="trigger-view">
    <TriggerConfig />
    <div class="mt-6">
      <ActiveHours />
    </div>
  </div>
</template>

<script setup lang="ts">
import TriggerConfig from '../components/TriggerConfig.vue'
import ActiveHours from '../components/ActiveHours.vue'
</script>

<style scoped>
.trigger-view {
  width: 100%;
}
</style>

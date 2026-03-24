<script setup lang="ts">
import { NAlert, NCard, NEmpty, NSkeleton } from "naive-ui"

defineProps<{
  emptyDescription?: string
  errorMessage?: string
  loading?: boolean
  showEmpty?: boolean
}>()
</script>

<template>
  <n-card class="panel-card" :bordered="false">
    <div class="panel-header">
      <slot name="header" />
    </div>

    <n-alert v-if="errorMessage" type="error" :show-icon="false" class="panel-alert">
      {{ errorMessage }}
    </n-alert>

    <div v-if="loading" class="scope-skeleton">
      <n-skeleton text :repeat="8" />
    </div>

    <n-empty v-else-if="showEmpty" :description="emptyDescription" />

    <slot v-else />
  </n-card>
</template>

<style scoped>
.panel-card {
  border-radius: 28px;
  box-shadow: 0 20px 50px rgba(29, 45, 59, 0.08);
}

.panel-header {
  display: grid;
  gap: 18px;
  margin-bottom: 18px;
}

.panel-alert {
  margin-bottom: 16px;
}

.scope-skeleton {
  padding: 8px 0;
}
</style>

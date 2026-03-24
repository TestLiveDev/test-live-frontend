<script setup lang="ts">
import { NAlert, NCard } from "naive-ui"

defineProps<{
  errorMessage?: string
  title: string
}>()
</script>

<template>
  <n-card :title="title" :bordered="false" class="crud-card">
    <template v-if="$slots['header-extra']" #header-extra>
      <slot name="header-extra" />
    </template>
    <template v-if="$slots.header" #header>
      <slot name="header" />
    </template>

    <n-alert v-if="errorMessage" type="error" :show-icon="false" class="crud-alert">
      {{ errorMessage }}
    </n-alert>

    <slot />
  </n-card>
</template>

<style scoped>
.crud-card {
  border-radius: 28px;
  box-shadow: 0 20px 50px rgba(29, 45, 59, 0.08);
}

.crud-alert {
  margin-bottom: 16px;
}
</style>

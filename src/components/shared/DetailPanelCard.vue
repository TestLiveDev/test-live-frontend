<script setup lang="ts">
import { NCard } from "naive-ui"
</script>

<template>
  <n-card class="detail-panel-card" :bordered="false">
    <slot />
  </n-card>
</template>

<style scoped>
.detail-panel-card {
  border-radius: 28px;
  box-shadow: 0 20px 50px rgba(29, 45, 59, 0.08);
}
</style>

<script setup lang="ts">
defineProps<{
  label?: string
  tone?: "default" | "highlight"
}>()
</script>

<template>
  <section class="detail-card" :class="{ 'detail-card--highlight': tone === 'highlight' }">
    <p v-if="label" class="section-label">{{ label }}</p>
    <slot />
  </section>
</template>

<style scoped>
.detail-card {
  padding: 18px;
  border: 1px solid rgba(90, 109, 129, 0.12);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.72);
}

.detail-card--highlight {
  background: linear-gradient(180deg, rgba(248, 251, 255, 0.98), rgba(255, 255, 255, 0.86));
}

.section-label {
  margin: 0 0 8px;
  font-size: 0.76rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #8a765b;
}
</style>

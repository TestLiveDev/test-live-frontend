<script setup lang="ts">
defineProps<{
  active?: boolean
  stacked?: boolean
}>()
</script>

<template>
  <button type="button" class="list-row" :class="{ 'list-row--active': active }">
    <div class="list-row__content" :class="{ 'list-row__content--stacked': stacked }">
      <slot />
    </div>
  </button>
</template>

<style scoped>
.list-row {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid rgba(90, 109, 129, 0.12);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.72);
  text-align: left;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.list-row:hover,
.list-row--active {
  transform: translateY(-1px);
  border-color: rgba(181, 97, 59, 0.36);
  box-shadow: 0 14px 30px rgba(29, 45, 59, 0.08);
}

.list-row__content {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.list-row__content--stacked {
  flex-direction: column;
  align-items: stretch;
}

.list-row__content > :first-child {
  min-width: 0;
  flex: 1;
}

button {
  font: inherit;
  cursor: pointer;
}

@media (max-width: 1080px) {
  .list-row__content {
    flex-direction: column;
  }
}
</style>

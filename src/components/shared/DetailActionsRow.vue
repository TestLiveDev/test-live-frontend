<template>
  <div class="detail-actions-row">
    <slot />
  </div>
</template>

<style scoped>
.detail-actions-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

@media (max-width: 1080px) {
  .detail-actions-row {
    flex-direction: column;
  }
}
</style>

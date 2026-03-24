<script setup lang="ts">
import { NAlert, NCard, NSelect } from "naive-ui"

import type { ReleaseScope } from "../../../types"

defineProps<{
  errorMessage: string
  loadingReleases: boolean
  releaseOptions: Array<{ label: string; value: number }>
  releaseScope: ReleaseScope | null
  selectedReleaseId: number | null
}>()

const emit = defineEmits<{
  "update:selectedReleaseId": [value: number | null]
}>()
</script>

<template>
  <n-card class="execution-hero" :bordered="false">
    <div class="execution-toolbar">
      <div>
        <p class="section-label">Execution</p>
      </div>

      <n-select
        :value="selectedReleaseId"
        :options="releaseOptions"
        :loading="loadingReleases"
        placeholder="Выберите релиз"
        class="release-select"
        @update:value="emit('update:selectedReleaseId', $event)"
      />
    </div>

    <n-alert v-if="errorMessage" type="error" :show-icon="false">
      {{ errorMessage }}
    </n-alert>

    <div v-if="releaseScope" class="summary-strip">
      <article class="summary-tile summary-tile--warm">
        <p class="section-label">Pass rate</p>
        <h3>{{ releaseScope.pass_rate }}%</h3>
        <p>{{ releaseScope.passed }} passed / {{ releaseScope.total_cases }} total</p>
      </article>
      <article class="summary-tile">
        <p class="section-label">Failed</p>
        <h3>{{ releaseScope.failed }}</h3>
        <p>Требуют внимания</p>
      </article>
      <article class="summary-tile">
        <p class="section-label">Blocked</p>
        <h3>{{ releaseScope.blocked }}</h3>
        <p>Заблокированные проверки</p>
      </article>
      <article class="summary-tile">
        <p class="section-label">Не запущен</p>
        <h3>{{ releaseScope.not_run }}</h3>
        <p>Еще не запускались</p>
      </article>
    </div>
  </n-card>
</template>

<style scoped>
.execution-hero {
  border-radius: 28px;
  box-shadow: 0 20px 50px rgba(29, 45, 59, 0.08);
  background:
    linear-gradient(180deg, rgba(255, 248, 241, 0.96), rgba(255, 252, 248, 0.94)),
    radial-gradient(circle at top right, rgba(181, 97, 59, 0.13), transparent 28%);
}

.execution-toolbar,
.summary-strip {
  display: grid;
  gap: 18px;
}

.execution-toolbar {
  grid-template-columns: minmax(0, 1fr) 280px;
  align-items: end;
}

.release-select {
  min-width: 220px;
}

.summary-strip {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-top: 20px;
}

.summary-tile {
  padding: 18px;
  border: 1px solid rgba(90, 109, 129, 0.12);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.72);
}

.summary-tile--warm {
  background: linear-gradient(180deg, rgba(255, 245, 236, 0.96), rgba(255, 255, 255, 0.82));
}

.summary-tile p,
.section-label,
h3 {
  margin: 0;
}

.summary-tile p {
  color: #627180;
}

.section-label {
  margin-bottom: 8px;
  font-size: 0.76rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #8a765b;
}

h3 {
  color: #172634;
}

@media (max-width: 1080px) {
  .execution-toolbar,
  .summary-strip {
    grid-template-columns: 1fr;
  }
}
</style>

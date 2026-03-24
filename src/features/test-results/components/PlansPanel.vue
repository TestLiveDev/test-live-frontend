<script setup lang="ts">
import { NButton, NInput, NSpace, NTag } from "naive-ui"

import { SelectableListItem, WorkspacePanel } from "../../../components/shared"
import type { ReleaseScope, ReleaseScopePlan } from "../../../types"

defineProps<{
  canDelete: boolean
  canWrite: boolean
  loading: boolean
  plans: ReleaseScopePlan[]
  releaseScope: ReleaseScope | null
  searchQuery: string
  selectedPlanId: number | null
}>()

const emit = defineEmits<{
  addExisting: []
  create: []
  delete: [planId: number, planName: string]
  select: [planId: number]
  "update:searchQuery": [value: string]
}>()
</script>

<template>
  <workspace-panel
    :loading="loading"
    :show-empty="!releaseScope || !plans.length"
    :empty-description="!releaseScope ? 'Выберите релиз, чтобы увидеть связанные тест-планы и кейсы.' : 'Тест-планы не найдены.'"
  >
    <template #header>
      <div>
        <p class="section-label">Test plans</p>
        <h3>{{ releaseScope?.release.name ?? 'Выберите релиз' }}</h3>
      </div>
      <n-space vertical class="panel-actions panel-actions--stretch">
        <n-button v-if="canWrite" type="primary" secondary block :disabled="!releaseScope" @click="emit('addExisting')">
          Add plan to release
        </n-button>
        <n-button v-if="canWrite" block :disabled="!releaseScope" @click="emit('create')">
          Add new test plan
        </n-button>
        <n-input :value="searchQuery" placeholder="Поиск по планам" clearable @update:value="emit('update:searchQuery', $event)" />
      </n-space>
    </template>

    <div class="plan-list">
      <selectable-list-item
        v-for="plan in plans"
        :key="plan.id"
        :active="selectedPlanId === plan.id"
        stacked
        @click="emit('select', plan.id)"
      >
          <div>
            <strong>{{ plan.name }}</strong>
            <p>{{ plan.description || "Описание тест-плана не заполнено." }}</p>
          </div>
          <div class="plan-row__stats">
            <n-tag size="small" round>{{ plan.not_run }}</n-tag>
            <n-tag size="small" round type="success">{{ plan.passed }}</n-tag>
            <n-tag size="small" round type="error">{{ plan.failed }}</n-tag>
            <n-tag size="small" round class="plan-stat-tag plan-stat-tag--blocked">{{ plan.blocked }}</n-tag>
            <n-tag size="small" round class="plan-stat-tag plan-stat-tag--skipped">{{ plan.skipped }}</n-tag>
            <n-button
              v-if="canDelete"
              size="tiny"
              tertiary
              type="error"
              @click.stop="emit('delete', plan.id, plan.name)"
            >
              Remove
            </n-button>
          </div>
      </selectable-list-item>
    </div>
  </workspace-panel>
</template>

<style scoped>
.panel-actions {
  width: 100%;
}

.panel-actions--stretch :deep(.n-button) {
  width: 100%;
}

.plan-list {
  display: grid;
  gap: 10px;
}

:deep(.list-row strong) {
  display: block;
  white-space: normal;
  overflow-wrap: break-word;
  word-break: normal;
  hyphens: auto;
  line-height: 1.35;
}

:deep(.list-row p),
.section-label,
h3 {
  margin: 0;
}

:deep(.list-row p) {
  color: #627180;
  white-space: normal;
  overflow-wrap: break-word;
  word-break: normal;
  hyphens: auto;
  line-height: 1.4;
}

.plan-row__stats {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-start;
}

.plan-row__stats :deep(.n-button) {
  margin-left: auto;
}

.plan-stat-tag--blocked {
  color: #fff;
  background: #172634;
  border-color: #172634;
}

.plan-stat-tag--skipped {
  color: #5f6875;
  background: #eef1f4;
  border-color: #d8dee5;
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
</style>

<script setup lang="ts">
import { NButton, NInput, NSpace } from "naive-ui"

import { SelectableListItem, WorkspacePanel } from "../../../components/shared"
import type { TestPlan } from "../../../types"

defineProps<{
  canDelete: boolean
  canWrite: boolean
  errorMessage: string
  loading: boolean
  plans: TestPlan[]
  searchQuery: string
  selectedPlanId: number | null
  totalPlans: number
}>()

const emit = defineEmits<{
  back: []
  create: []
  delete: [planId: number, planName: string]
  edit: []
  select: [planId: number]
  "update:searchQuery": [value: string]
}>()
</script>

<template>
  <workspace-panel
    :error-message="errorMessage"
    :loading="loading"
    :show-empty="!plans.length"
    :empty-description="!totalPlans ? 'Добавьте первый тест-план в библиотеку.' : 'Тест-планы не найдены.'"
  >
    <template #header>
      <div>
        <p class="section-label">Test plans</p>
      </div>
      <n-space vertical class="panel-actions panel-actions--stretch">
        <n-button @click="emit('back')">Back to releases</n-button>
        <n-button v-if="canWrite" type="primary" secondary block @click="emit('create')">
          Add new test plan
        </n-button>
        <n-button v-if="canWrite" block :disabled="!selectedPlanId" @click="emit('edit')">
          Edit plan
        </n-button>
        <n-input :value="searchQuery" placeholder="Поиск по планам" clearable @update:value="emit('update:searchQuery', $event)" />
      </n-space>
    </template>

    <div class="plan-list">
      <selectable-list-item
        v-for="plan in plans"
        :key="plan.id"
        :active="selectedPlanId === plan.id"
        @click="emit('select', plan.id)"
      >
          <div>
            <strong>{{ plan.name }}</strong>
            <p>{{ plan.description || "Описание тест-плана не заполнено." }}</p>
          </div>
          <n-space v-if="canDelete" vertical size="small" align="end">
            <n-button size="tiny" tertiary type="error" @click.stop="emit('delete', plan.id, plan.name)">
              Remove
            </n-button>
          </n-space>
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
  gap: 12px;
}
:deep(.list-row strong) {
  display: block;
  line-height: 1.35;
}

:deep(.list-row p),
.section-label {
  margin: 0;
}

:deep(.list-row p) {
  color: #627180;
}

.section-label {
  margin-bottom: 8px;
  font-size: 0.76rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #8a765b;
}
</style>

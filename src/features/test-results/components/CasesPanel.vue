<script setup lang="ts">
import { NButton, NInput, NSelect, NSpace, NTag } from "naive-ui"

import { SelectableListItem, WorkspacePanel } from "../../../components/shared"
import type { ReleaseScopeCase, ReleaseScopePlan } from "../../../types"

defineProps<{
  canDelete: boolean
  canWrite: boolean
  getCaseStatusCode: (testCase: ReleaseScopeCase) => string
  getCaseStatusLabel: (testCase: ReleaseScopeCase) => string
  getStatusType: (statusCode: string) => "error" | "warning" | "success" | "default"
  loading: boolean
  searchQuery: string
  selectedCaseId: number | null
  selectedPlan: ReleaseScopePlan | null
  selectedStatusFilter: string | null
  statusFilterOptions: Array<{ label: string; value: string }>
  testCases: ReleaseScopeCase[]
}>()

const emit = defineEmits<{
  addExisting: []
  create: []
  delete: [testCase: ReleaseScopeCase]
  select: [caseId: number]
  "update:searchQuery": [value: string]
  "update:selectedStatusFilter": [value: string | null]
}>()
</script>

<template>
  <workspace-panel
    :loading="loading"
    :show-empty="!selectedPlan || !testCases.length"
    :empty-description="!selectedPlan ? 'Выберите тест-план слева, чтобы увидеть связанные кейсы.' : 'Для выбранного тест-плана нет кейсов по текущим фильтрам.'"
  >
    <template #header>
      <div>
        <p class="section-label">Test cases</p>
        <h3>{{ selectedPlan?.name ?? 'Выберите тест-план' }}</h3>
      </div>
      <n-space vertical size="small" class="scope-filters panel-actions--stretch">
        <n-button v-if="canWrite" type="primary" secondary block :disabled="!selectedPlan" @click="emit('addExisting')">
          Add case to release
        </n-button>
        <n-button v-if="canWrite" block :disabled="!selectedPlan" @click="emit('create')">
          Add new test case
        </n-button>
        <n-input :value="searchQuery" placeholder="Поиск по кейсам" clearable @update:value="emit('update:searchQuery', $event)" />
        <n-select
          :value="selectedStatusFilter"
          :options="statusFilterOptions"
          placeholder="Фильтр по статусу"
          clearable
          @update:value="emit('update:selectedStatusFilter', $event)"
        />
      </n-space>
    </template>

    <div class="case-list">
      <selectable-list-item
        v-for="testCase in testCases"
        :key="testCase.id"
        :active="selectedCaseId === testCase.id"
        @click="emit('select', testCase.id)"
      >
          <div>
            <strong>{{ testCase.name }}</strong>
            <p>{{ testCase.description || "Описание кейса пока не заполнено." }}</p>
          </div>
          <n-space vertical size="small" align="end">
            <n-tag size="small" round :type="getStatusType(getCaseStatusCode(testCase))">
              {{ getCaseStatusLabel(testCase) }}
            </n-tag>
            <n-button v-if="canDelete" size="tiny" tertiary type="error" @click.stop="emit('delete', testCase)">
              Remove
            </n-button>
          </n-space>
      </selectable-list-item>
    </div>
  </workspace-panel>
</template>

<style scoped>
.scope-filters {
  align-self: end;
}

.panel-actions--stretch :deep(.n-button) {
  width: 100%;
}

.case-list {
  display: grid;
  gap: 10px;
}

:deep(.list-row strong) {
  display: block;
  line-height: 1.35;
}

:deep(.list-row p),
.section-label,
h3 {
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

h3 {
  color: #172634;
}
</style>

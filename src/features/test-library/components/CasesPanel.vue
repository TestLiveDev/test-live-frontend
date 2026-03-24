<script setup lang="ts">
import { NButton, NInput, NSpace } from "naive-ui"

import { SelectableListItem, WorkspacePanel } from "../../../components/shared"
import type { TestCase, TestPlan } from "../../../types"

defineProps<{
  canDelete: boolean
  canWrite: boolean
  loading: boolean
  searchQuery: string
  selectedCaseId: number | null
  selectedPlan: TestPlan | null
  testCases: TestCase[]
  totalCases: number
}>()

const emit = defineEmits<{
  create: []
  delete: [testCase: TestCase]
  select: [caseId: number]
  "update:searchQuery": [value: string]
}>()
</script>

<template>
  <workspace-panel
    :loading="loading"
    :show-empty="!selectedPlan || !testCases.length"
    :empty-description="!selectedPlan ? 'Выберите тест-план слева, чтобы увидеть кейсы.' : (!totalCases ? 'Для выбранного тест-плана пока нет тест-кейсов.' : 'Тест-кейсы не найдены.')"
  >
    <template #header>
      <div>
        <p class="section-label">Test cases</p>
        <h3>{{ selectedPlan?.name ?? "Выберите тест-план" }}</h3>
      </div>
      <n-space vertical size="small" class="panel-actions panel-actions--stretch">
        <n-button v-if="canWrite" type="primary" secondary block :disabled="!selectedPlan" @click="emit('create')">
          Add new test case
        </n-button>
        <n-input :value="searchQuery" placeholder="Поиск по кейсам" clearable @update:value="emit('update:searchQuery', $event)" />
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
          <n-space v-if="canDelete" vertical size="small" align="end">
            <n-button size="tiny" tertiary type="error" @click.stop="emit('delete', testCase)">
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

.case-list {
  display: grid;
  gap: 12px;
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

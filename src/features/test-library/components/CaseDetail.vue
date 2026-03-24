<script setup lang="ts">
import { BookOutline } from "@vicons/ionicons5"
import { computed, reactive, watch } from "vue"
import { NButton, NEmpty, NForm, NFormItem, NIcon, NInput, type FormInst, type FormRules } from "naive-ui"
import { ref } from "vue"

import { DetailActionsRow, DetailPanelCard, DetailSectionBlock } from "../../../components/shared"
import type { TestCase } from "../../../types"
import type { CaseFormValues } from "../../testing-workspace"

const props = defineProps<{
  canDelete: boolean
  canWrite: boolean
  saving: boolean
  selectedCase: TestCase | null
  selectedPlanName: string | null
}>()

const emit = defineEmits<{
  delete: [testCase: TestCase]
  save: [payload: CaseFormValues]
}>()

const formRef = ref<FormInst | null>(null)
const formModel = reactive<CaseFormValues>({
  name: "",
  description: "",
  preconditions: "",
  postconditions: "",
})

const rules: FormRules = {
  name: [
    {
      required: true,
      message: "Введите название тест-кейса",
      trigger: ["input", "blur"],
    },
  ],
}

const hasSelection = computed(() => props.selectedCase !== null)

function syncForm(testCase: TestCase | null) {
  formModel.name = testCase?.name ?? ""
  formModel.description = testCase?.description ?? ""
  formModel.preconditions = testCase?.preconditions ?? ""
  formModel.postconditions = testCase?.postconditions ?? ""
}

async function handleSave() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  emit("save", {
    name: formModel.name.trim(),
    description: formModel.description.trim(),
    preconditions: formModel.preconditions.trim(),
    postconditions: formModel.postconditions.trim(),
  })
}

watch(
  () => props.selectedCase,
  (testCase) => {
    syncForm(testCase)
  },
  { immediate: true },
)
</script>

<template>
  <detail-panel-card>
    <template v-if="hasSelection && selectedCase">
      <div class="detail-header">
        <div>
          <p class="section-label">Selected case</p>
          <h3>{{ selectedCase.name }}</h3>
          <p class="section-copy">{{ selectedPlanName }}</p>
        </div>
      </div>

      <n-form ref="formRef" :model="formModel" :rules="rules" label-placement="top" class="detail-sections">
        <detail-section-block>
          <n-form-item label="Name" path="name">
            <n-input v-model:value="formModel.name" :disabled="!canWrite" placeholder="Название тест-кейса" />
          </n-form-item>
        </detail-section-block>

        <detail-section-block>
          <n-form-item label="Description">
            <n-input
              v-model:value="formModel.description"
              :disabled="!canWrite"
              type="textarea"
              placeholder="Описание кейса"
              :autosize="{ minRows: 4, maxRows: 8 }"
            />
          </n-form-item>
        </detail-section-block>

        <detail-section-block>
          <n-form-item label="Preconditions">
            <n-input
              v-model:value="formModel.preconditions"
              :disabled="!canWrite"
              type="textarea"
              placeholder="Что должно быть подготовлено до запуска"
              :autosize="{ minRows: 3, maxRows: 6 }"
            />
          </n-form-item>
        </detail-section-block>

        <detail-section-block>
          <n-form-item label="Postconditions">
            <n-input
              v-model:value="formModel.postconditions"
              :disabled="!canWrite"
              type="textarea"
              placeholder="Что ожидается после выполнения"
              :autosize="{ minRows: 3, maxRows: 6 }"
            />
          </n-form-item>
        </detail-section-block>

        <detail-actions-row>
          <n-button v-if="canDelete" tertiary type="error" @click="emit('delete', selectedCase)">
            Remove case
          </n-button>
          <n-button v-if="canWrite" type="primary" :loading="saving" @click="handleSave">
            Save changes
          </n-button>
        </detail-actions-row>
      </n-form>
    </template>

    <n-empty v-else description="Выберите кейс, чтобы редактировать его в правой колонке.">
      <template #icon>
        <n-icon size="42">
          <BookOutline />
        </n-icon>
      </template>
    </n-empty>
  </detail-panel-card>
</template>

<style scoped>
.detail-header,
.detail-sections {
  display: grid;
  gap: 18px;
}

:deep(.detail-card .n-form-item) {
  margin-bottom: 0;
}

.section-label,
.section-copy,
h3 {
  margin: 0;
}

.section-label {
  margin-bottom: 8px;
  font-size: 0.76rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #8a765b;
}

.section-copy {
  color: #627180;
}

h3 {
  color: #172634;
}
</style>

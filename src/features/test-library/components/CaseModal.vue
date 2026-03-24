<script setup lang="ts">
import { reactive, watch } from "vue"
import { NButton, NCard, NForm, NFormItem, NInput, NModal, type FormInst, type FormRules } from "naive-ui"
import { ref } from "vue"

import type { CaseFormValues } from "../../testing-workspace"

const props = defineProps<{
  initialValues?: CaseFormValues
  loading: boolean
  show: boolean
  submitLabel?: string
  title?: string
}>()

const emit = defineEmits<{
  close: []
  submit: [payload: CaseFormValues]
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

function resetForm() {
  formModel.name = ""
  formModel.description = ""
  formModel.preconditions = ""
  formModel.postconditions = ""
}

function syncForm(values?: CaseFormValues) {
  if (!values) {
    resetForm()
    return
  }

  formModel.name = values.name
  formModel.description = values.description
  formModel.preconditions = values.preconditions
  formModel.postconditions = values.postconditions
}

function handleShowUpdate(value: boolean) {
  if (!value && !props.loading) {
    emit("close")
  }
}

async function handleSubmit() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  emit("submit", {
    name: formModel.name.trim(),
    description: formModel.description.trim(),
    preconditions: formModel.preconditions.trim(),
    postconditions: formModel.postconditions.trim(),
  })
}

watch(
  () => props.show,
  (show) => {
    if (show) {
      syncForm(props.initialValues)
    }
  },
  { immediate: true },
)
</script>

<template>
  <n-modal :show="show" :mask-closable="!loading" @update:show="handleShowUpdate">
    <n-card
      :title="title ?? 'Add test case'"
      :bordered="false"
      class="library-modal"
      size="huge"
      role="dialog"
      aria-modal="true"
    >
      <n-form ref="formRef" :model="formModel" :rules="rules" label-placement="top">
        <n-form-item label="Name" path="name">
          <n-input v-model:value="formModel.name" placeholder="Например, Login with valid credentials" />
        </n-form-item>
        <n-form-item label="Description">
          <n-input
            v-model:value="formModel.description"
            type="textarea"
            placeholder="Что именно проверяет кейс"
            :autosize="{ minRows: 3, maxRows: 6 }"
          />
        </n-form-item>
        <n-form-item label="Preconditions">
          <n-input
            v-model:value="formModel.preconditions"
            type="textarea"
            placeholder="Что должно быть подготовлено до запуска"
            :autosize="{ minRows: 2, maxRows: 5 }"
          />
        </n-form-item>
        <n-form-item label="Postconditions">
          <n-input
            v-model:value="formModel.postconditions"
            type="textarea"
            placeholder="Что ожидается после выполнения"
            :autosize="{ minRows: 2, maxRows: 5 }"
          />
        </n-form-item>
      </n-form>

      <template #footer>
        <div class="modal-footer">
          <n-button :disabled="loading" @click="emit('close')">
            Cancel
          </n-button>
          <n-button type="primary" :loading="loading" @click="handleSubmit">
            {{ submitLabel ?? "Create test case" }}
          </n-button>
        </div>
      </template>
    </n-card>
  </n-modal>
</template>

<style scoped>
.library-modal {
  width: min(640px, calc(100vw - 24px));
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>

<script setup lang="ts">
import { reactive, watch } from "vue"
import { NButton, NCard, NForm, NFormItem, NInput, NModal, type FormInst, type FormRules } from "naive-ui"
import { ref } from "vue"

import type { NameDescriptionFormValues } from "../../testing-workspace"

const props = defineProps<{
  initialValues: NameDescriptionFormValues
  loading: boolean
  show: boolean
  submitLabel: string
  title: string
}>()

const emit = defineEmits<{
  close: []
  submit: [payload: NameDescriptionFormValues]
}>()

const formRef = ref<FormInst | null>(null)
const formModel = reactive<NameDescriptionFormValues>({
  name: "",
  description: "",
})

const rules: FormRules = {
  name: [
    {
      required: true,
      message: "Введите название тест-плана",
      trigger: ["input", "blur"],
    },
  ],
}

function syncForm(values: NameDescriptionFormValues) {
  formModel.name = values.name
  formModel.description = values.description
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
  })
}

watch(
  () => [props.show, props.initialValues] as const,
  ([show, initialValues]) => {
    if (show) {
      syncForm(initialValues)
    }
  },
  { immediate: true },
)
</script>

<template>
  <n-modal :show="show" :mask-closable="!loading" @update:show="handleShowUpdate">
    <n-card
      :title="title"
      :bordered="false"
      class="library-modal"
      size="huge"
      role="dialog"
      aria-modal="true"
    >
      <n-form ref="formRef" :model="formModel" :rules="rules" label-placement="top">
        <n-form-item label="Name" path="name">
          <n-input v-model:value="formModel.name" placeholder="Например, Release smoke" />
        </n-form-item>
        <n-form-item label="Description">
          <n-input
            v-model:value="formModel.description"
            type="textarea"
            placeholder="Краткое описание тест-плана"
            :autosize="{ minRows: 3, maxRows: 6 }"
          />
        </n-form-item>
      </n-form>

      <template #footer>
        <div class="modal-footer">
          <n-button :disabled="loading" @click="emit('close')">
            Cancel
          </n-button>
          <n-button type="primary" :loading="loading" @click="handleSubmit">
            {{ submitLabel }}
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

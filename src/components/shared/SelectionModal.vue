<script setup lang="ts">
import { NButton, NCard, NEmpty, NModal, NSelect, NSpace, NText } from "naive-ui"

defineProps<{
  description: string
  emptyDescription: string
  loading: boolean
  options: Array<{ label: string; value: number }>
  placeholder?: string
  show: boolean
  submitDisabled: boolean
  submitLabel: string
  title: string
  value: number | null
}>()

const emit = defineEmits<{
  close: []
  submit: []
  "update:value": [value: number | null]
}>()

function handleShowUpdate(value: boolean) {
  if (!value) {
    emit("close")
  }
}
</script>

<template>
  <n-modal :show="show" :mask-closable="!loading" @update:show="handleShowUpdate">
    <n-card :title="title" :bordered="false" class="select-modal" size="huge" role="dialog" aria-modal="true">
      <n-space vertical>
        <n-text depth="3">
          {{ description }}
        </n-text>
        <n-select
          :value="value"
          :options="options"
          :loading="loading"
          :placeholder="placeholder ?? 'Выберите значение'"
          filterable
          @update:value="emit('update:value', $event)"
        />
        <n-empty v-if="!loading && !options.length" :description="emptyDescription" />
      </n-space>

      <template #footer>
        <div class="modal-footer">
          <n-button :disabled="loading" @click="emit('close')">
            Cancel
          </n-button>
          <n-button type="primary" :loading="loading" :disabled="submitDisabled" @click="emit('submit')">
            {{ submitLabel }}
          </n-button>
        </div>
      </template>
    </n-card>
  </n-modal>
</template>

<style scoped>
.select-modal {
  width: min(560px, calc(100vw - 24px));
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>

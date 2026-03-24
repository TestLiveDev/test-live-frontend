<script setup lang="ts">
import { NButton, NCard, NModal } from "naive-ui"

const props = defineProps<{
  loading: boolean
  show: boolean
  submitLabel: string
  title: string
}>()

const emit = defineEmits<{
  close: []
  submit: []
}>()

function handleShowUpdate(value: boolean) {
  if (!value && !props.loading) {
    emit("close")
  }
}
</script>

<template>
  <n-modal :show="show" :mask-closable="!loading" @update:show="handleShowUpdate">
    <n-card :title="title" :bordered="false" class="entity-modal" size="huge" role="dialog" aria-modal="true">
      <slot />

      <template #footer>
        <div class="modal-footer">
          <n-button :disabled="loading" @click="emit('close')">
            Cancel
          </n-button>
          <n-button type="primary" :loading="loading" @click="emit('submit')">
            {{ submitLabel }}
          </n-button>
        </div>
      </template>
    </n-card>
  </n-modal>
</template>

<style scoped>
.entity-modal {
  width: min(640px, calc(100vw - 24px));
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>

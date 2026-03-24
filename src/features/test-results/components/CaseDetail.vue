<script setup lang="ts">
import { CheckmarkDoneOutline } from "@vicons/ionicons5"
import { computed, reactive, ref, watch } from "vue"
import {
  NAlert,
  NButton,
  NEmpty,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  NSelect,
  NSpace,
  NTag,
  type FormInst,
  type FormRules,
} from "naive-ui"

import { DetailActionsRow, DetailPanelCard, DetailSectionBlock } from "../../../components/shared"
import type { ResultFormValues } from "../composables/use-test-results"
import type { ReleaseScopeCase } from "../../../types"

const props = defineProps<{
  canDelete: boolean
  canWrite: boolean
  downloadAttachment: (attachment: NonNullable<ReleaseScopeCase["result"]>["attachments"][number]) => void
  errorMessage: string
  getAttachmentSizeLabel: (sizeBytes: number) => string
  getCaseStatusCode: (testCase: ReleaseScopeCase) => string
  getCaseStatusLabel: (testCase: ReleaseScopeCase) => string
  getStatusType: (statusCode: string) => "error" | "warning" | "success" | "default"
  pendingAttachments: File[]
  removeAttachment: (attachment: NonNullable<ReleaseScopeCase["result"]>["attachments"][number]) => void
  removePendingAttachment: (index: number) => void
  removingAttachmentId: number | null
  resultStatusOptions: Array<{ label: string; value: number }>
  saving: boolean
  selectedCase: ReleaseScopeCase | null
  selectedPlanName: string | null
  uploadingAttachment: boolean
}>()

const emit = defineEmits<{
  delete: [testCase: ReleaseScopeCase]
  save: [payload: ResultFormValues]
  selectFiles: []
  queueFiles: [files: File[]]
}>()

const formRef = ref<FormInst | null>(null)
const attachmentInputRef = ref<HTMLInputElement | null>(null)
const formModel = reactive<ResultFormValues>({
  id_status: null,
  comment: "",
  executed_by: "",
})

const rules: FormRules = {
  id_status: [
    {
      required: true,
      type: "number",
      message: "Выберите результат выполнения",
      trigger: ["change", "blur"],
    },
  ],
}

const hasSelection = computed(() => props.selectedCase !== null)
const saveLabel = computed(() => {
  if (!props.selectedCase) {
    return "Save result"
  }

  if (props.pendingAttachments.length) {
    return props.selectedCase.result ? "Update result and upload files" : "Save result and upload files"
  }

  return props.selectedCase.result ? "Update result" : "Save result"
})

function syncForm(testCase: ReleaseScopeCase | null) {
  formModel.id_status = testCase?.result?.id_status ?? props.resultStatusOptions[0]?.value ?? null
  formModel.comment = testCase?.result?.comment ?? ""
  formModel.executed_by = testCase?.result?.executed_by ?? ""
}

function openAttachmentPicker() {
  if (!props.selectedCase || props.uploadingAttachment || props.saving) {
    return
  }

  emit("selectFiles")
  attachmentInputRef.value?.click()
}

function handleAttachmentSelected(event: Event) {
  const input = event.target as HTMLInputElement | null
  const files = Array.from(input?.files ?? [])
  emit("queueFiles", files)

  if (input) {
    input.value = ""
  }
}

async function handleSave() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  emit("save", {
    id_status: formModel.id_status,
    comment: formModel.comment.trim(),
    executed_by: formModel.executed_by.trim(),
  })
}

watch(
  () => [props.selectedCase, props.resultStatusOptions] as const,
  ([testCase]) => {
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
        <n-tag round :type="getStatusType(getCaseStatusCode(selectedCase))">
          {{ getCaseStatusLabel(selectedCase) }}
        </n-tag>
      </div>

      <div class="detail-sections">
        <detail-section-block label="Description">
          <p>{{ selectedCase.description || "Описание кейса пока не заполнено." }}</p>
        </detail-section-block>

        <detail-section-block label="Preconditions">
          <p>{{ selectedCase.preconditions || "" }}</p>
        </detail-section-block>

        <detail-section-block label="Postconditions">
          <p>{{ selectedCase.postconditions || "" }}</p>
        </detail-section-block>

        <detail-section-block label="Execution result" tone="highlight">
          <div class="result-header">
            <div />
            <p v-if="selectedCase.result" class="result-last-run">
              <strong>{{ new Date(selectedCase.result.executed_at).toLocaleString() }}</strong>
            </p>
          </div>

          <n-form ref="formRef" :model="formModel" :rules="rules" label-placement="top">
            <n-form-item label="Status" path="id_status">
              <n-select
                v-model:value="formModel.id_status"
                :disabled="!canWrite"
                :options="resultStatusOptions"
                placeholder="Выберите статус"
              />
            </n-form-item>

            <n-form-item label="Executed by">
              <n-input v-model:value="formModel.executed_by" :disabled="!canWrite" placeholder="Например, qa.engineer" />
            </n-form-item>

            <n-form-item label="Comment">
              <n-input
                v-model:value="formModel.comment"
                :disabled="!canWrite"
                type="textarea"
                placeholder="Что произошло при выполнении кейса"
                :autosize="{ minRows: 4, maxRows: 8 }"
              />
            </n-form-item>
          </n-form>

          <section class="attachments-panel">
            <div class="attachments-panel__header">
              <div>
                <p class="section-label">Attachments</p>
                <p class="section-copy">Файлы результата выполнения: скриншоты, логи, отчеты.</p>
              </div>
              <n-button
                v-if="canWrite"
                type="default"
                secondary
                :loading="uploadingAttachment"
                @click="openAttachmentPicker"
              >
                Select files
              </n-button>
              <input
                ref="attachmentInputRef"
                class="attachment-input"
                type="file"
                multiple
                @change="handleAttachmentSelected"
              />
            </div>

            <n-alert v-if="pendingAttachments.length" type="info" :show-icon="false">
              {{ pendingAttachments.length }} файл(ов) будут загружены вместе с сохранением результата.
            </n-alert>

            <div v-if="pendingAttachments.length" class="attachment-list">
              <article
                v-for="(attachment, index) in pendingAttachments"
                :key="`${attachment.name}-${attachment.size}-${index}`"
                class="attachment-row attachment-row--pending"
              >
                <div>
                  <strong>{{ attachment.name }}</strong>
                  <p>{{ getAttachmentSizeLabel(attachment.size) }} · будет загружен после Save result</p>
                </div>
                <n-button v-if="canWrite" size="small" tertiary @click="removePendingAttachment(index)">
                  Remove
                </n-button>
              </article>
            </div>

            <div v-if="selectedCase.result?.attachments.length" class="attachment-list">
              <article
                v-for="attachment in selectedCase.result.attachments"
                :key="attachment.id"
                class="attachment-row"
              >
                <div>
                  <strong>{{ attachment.original_name }}</strong>
                  <p>
                    {{ getAttachmentSizeLabel(attachment.size_bytes) }}
                    <span v-if="attachment.content_type"> · {{ attachment.content_type }}</span>
                    · {{ new Date(attachment.created_at).toLocaleString() }}
                  </p>
                </div>
                <n-space>
                  <n-button size="small" tertiary @click="downloadAttachment(attachment)">
                    Download
                  </n-button>
                  <n-button
                    v-if="canDelete"
                    size="small"
                    tertiary
                    type="error"
                    :loading="removingAttachmentId === attachment.id"
                    @click="removeAttachment(attachment)"
                  >
                    Delete
                  </n-button>
                </n-space>
              </article>
            </div>

            <n-empty v-else-if="!pendingAttachments.length" size="small" description="Файлы еще не прикреплены." />
          </section>

          <detail-actions-row class="result-actions">
            <n-space>
              <n-button v-if="canDelete" tertiary type="error" @click="emit('delete', selectedCase)">
                Remove from release
              </n-button>
              <n-button v-if="canWrite" type="primary" :loading="saving" @click="handleSave">
                {{ saveLabel }}
              </n-button>
            </n-space>
          </detail-actions-row>
        </detail-section-block>
      </div>
    </template>

    <n-empty v-else description="Выберите кейс слева, чтобы увидеть шаги, описание и форму результата.">
      <template #icon>
        <n-icon size="42">
          <CheckmarkDoneOutline />
        </n-icon>
      </template>
    </n-empty>
  </detail-panel-card>
</template>

<style scoped>
.detail-header,
.detail-sections,
.result-header,
.attachments-panel,
.attachments-panel__header,
.attachment-list {
  display: grid;
  gap: 18px;
}

.detail-header {
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
}

.result-header,
.result-actions {
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
}

.attachments-panel {
  margin-top: 8px;
  gap: 14px;
}

.attachments-panel__header {
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: 14px;
}

.attachment-input {
  display: none;
}

.attachment-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid rgba(90, 109, 129, 0.12);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.82);
}

.attachment-row--pending {
  background: rgba(244, 248, 255, 0.88);
  border-style: dashed;
}

.attachment-row strong {
  display: block;
  color: #172634;
}

.attachment-row p {
  margin: 4px 0 0;
}

.section-label,
.section-copy,
.detail-card p,
.result-last-run,
h3 {
  margin: 0;
}

.detail-card p,
.section-copy,
.result-last-run {
  color: #627180;
}

.section-label {
  margin-bottom: 8px;
  font-size: 0.76rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #8a765b;
}

.result-last-run strong,
h3 {
  color: #172634;
}

@media (max-width: 1080px) {
  .detail-header,
  .result-header,
  .attachments-panel__header,
  .result-actions {
    grid-template-columns: 1fr;
  }

  .attachment-row {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

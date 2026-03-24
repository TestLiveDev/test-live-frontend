<script setup lang="ts">
import { computed, h, onMounted, reactive, ref, watch } from "vue"
import {
  NButton,
  NDataTable,
  NForm,
  NFormItem,
  NInput,
  NSpace,
  NTag,
  type DataTableColumns,
  type FormInst,
  type FormRules,
  useDialog,
  useMessage,
} from "naive-ui"
import { useRoute, useRouter } from "vue-router"

import { CrudPageCard, EntityFormModal } from "../components/shared"
import { confirmDestructiveAction, useAsyncList, useEntityModal, useProjectPermissions } from "../composables"
import { releasesApi } from "../services/project-workspace"
import type { Release } from "../types"
import { formatDateTime, renderTableActions, type TableAction } from "../utils"

interface ReleaseFormModel {
  name: string
  description: string
}

const submitting = ref(false)
const formRef = ref<FormInst | null>(null)

const dialog = useDialog()
const message = useMessage()
const router = useRouter()
const route = useRoute()

const projectId = computed(() => Number(route.params.projectId))
const { canWrite, canDelete, canManageMembers } = useProjectPermissions(projectId)

const formModel = reactive<ReleaseFormModel>({
  name: "",
  description: "",
})

const rules: FormRules = {
  name: [
    {
      required: true,
      message: "Введите название релиза",
      trigger: ["input", "blur"],
    },
  ],
}

const { errorMessage, items: releases, loading, reload: loadReleases } = useAsyncList(
  () => releasesApi.list(projectId.value),
  "Не удалось загрузить релизы",
)

function populateForm(release: Release) {
  formModel.name = release.name
  formModel.description = release.description ?? ""
}

const {
  close: closeModal,
  editingId: editingReleaseId,
  openCreate: openCreateModal,
  openEdit: openEditModal,
  showModal,
} = useEntityModal<Release, number>({
  getId: (release) => release.id,
  populate: populateForm,
  reset: () => {
    formModel.name = ""
    formModel.description = ""
  },
})

const isEditing = () => editingReleaseId.value !== null

function getStatusType(row: Release): "error" | "warning" | "success" | "default" {
  if (row.status?.code === "failed") {
    return "error"
  }

  if (row.status?.code === "planning") {
    return "warning"
  }

  if (row.status?.code) {
    return "success"
  }

  return "default"
}

function handleModalClose() {
  closeModal(submitting.value)
}

async function submitForm() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  submitting.value = true
  errorMessage.value = ""

  try {
    const payload = {
      id_project: projectId.value,
      name: formModel.name.trim(),
      description: formModel.description.trim() || null,
    }

    if (editingReleaseId.value === null) {
      await releasesApi.create(payload)
      message.success("Релиз создан")
    } else {
      await releasesApi.update(editingReleaseId.value, payload)
      message.success("Релиз обновлен")
    }

    closeModal()
    await loadReleases()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Не удалось сохранить релиз"
  } finally {
    submitting.value = false
  }
}

function confirmDelete(release: Release) {
  confirmDestructiveAction(dialog, {
    title: "Удалить релиз",
    content: `Релиз \"${release.name}\" будет удален без возможности восстановления.`,
    onConfirm: async () => {
      try {
        await releasesApi.remove(release.id)
        message.success("Релиз удален")
        await loadReleases()
      } catch (error) {
        errorMessage.value = error instanceof Error ? error.message : "Не удалось удалить релиз"
      }
    },
  })
}

function openExecution(release: Release) {
  void router.push({
    name: "results",
    params: { projectId: String(projectId.value), releaseId: String(release.id) },
  })
}

function openLibrary() {
  void router.push({ name: "library", params: { projectId: String(projectId.value) } })
}

function openMembers() {
  void router.push({ name: "project-members", params: { projectId: String(projectId.value) } })
}

function goToProjects() {
  void router.push({ name: "projects" })
}

const columns: DataTableColumns<Release> = [
  { title: "ID", key: "id", width: 80 },
  { title: "Name", key: "name" },
  {
    title: "Status",
    key: "status",
    render: (row) =>
      h(
        NTag,
        {
          round: true,
          type: getStatusType(row),
        },
        {
          default: () => row.status?.name ?? `Status #${row.id_status}`,
        },
      ),
  },
  {
    title: "Description",
    key: "description",
    render: (row) => row.description ?? "-",
  },
  {
    title: "Updated",
    key: "updated_at",
    render: (row) => formatDateTime(row.updated_at),
  },
  {
    title: "Actions",
    key: "actions",
    width: 260,
    render: (row) => {
      const actions: TableAction[] = [
        { label: "Open", onClick: () => openExecution(row), tertiary: false, type: "primary" },
      ]

      if (canWrite.value) {
        actions.push({ label: "Edit", onClick: () => openEditModal(row) })
      }

      if (canDelete.value) {
        actions.push({ label: "Delete", onClick: () => confirmDelete(row), type: "error" })
      }

      return renderTableActions(actions)
    },
  },
]

onMounted(() => {
  void loadReleases()
})

watch(projectId, () => {
  void loadReleases()
})
</script>

<template>
  <section class="releases-grid">
    <crud-page-card title="Release register" :error-message="errorMessage">
      <template #header-extra>
        <n-space>
          <n-button @click="openLibrary">Open test library</n-button>
          <n-button v-if="canManageMembers" @click="openMembers">Manage members</n-button>
          <n-button @click="goToProjects">Back to projects</n-button>
          <n-button tertiary @click="loadReleases">Refresh</n-button>
          <n-button v-if="canWrite" type="primary" @click="openCreateModal">Add release</n-button>
        </n-space>
      </template>

      <n-data-table
        :columns="columns"
        :data="releases"
        :loading="loading"
        :pagination="{ pageSize: 8 }"
        :bordered="false"
      />
    </crud-page-card>

    <entity-form-modal
      :show="showModal"
      :loading="submitting"
      :title="isEditing() ? 'Edit release' : 'Add release'"
      :submit-label="isEditing() ? 'Save changes' : 'Create release'"
      @close="handleModalClose"
      @submit="submitForm"
    >
      <n-form ref="formRef" :model="formModel" :rules="rules" label-placement="top">
        <n-form-item label="Name" path="name">
          <n-input v-model:value="formModel.name" placeholder="Например, Release 1.4" />
        </n-form-item>

        <n-form-item label="Description" path="description">
          <n-input
            v-model:value="formModel.description"
            type="textarea"
            placeholder="Коротко опишите цель и наполнение релиза"
            :autosize="{ minRows: 4, maxRows: 7 }"
          />
        </n-form-item>
      </n-form>
    </entity-form-modal>
  </section>
</template>

<style scoped>
.releases-grid {
  display: grid;
}
</style>

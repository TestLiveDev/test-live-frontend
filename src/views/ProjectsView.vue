<script setup lang="ts">
import { onMounted, reactive, ref } from "vue"
import {
  NButton,
  NDataTable,
  NForm,
  NFormItem,
  NInput,
  NSpace,
  type DataTableColumns,
  type FormInst,
  type FormRules,
  useDialog,
  useMessage,
} from "naive-ui"
import { useRouter } from "vue-router"

import { CrudPageCard, EntityFormModal } from "../components/shared"
import { confirmDestructiveAction, useAsyncList, useEntityModal } from "../composables"
import { projectsApi } from "../services/project-workspace"
import type { Project } from "../types"
import { formatDateTime, renderTableActions } from "../utils"

interface ProjectFormModel {
  name: string
  description: string
}

const router = useRouter()
const dialog = useDialog()
const message = useMessage()

const submitting = ref(false)
const formRef = ref<FormInst | null>(null)

const formModel = reactive<ProjectFormModel>({
  name: "",
  description: "",
})

const rules: FormRules = {
  name: [
    {
      required: true,
      message: "Введите название проекта",
      trigger: ["input", "blur"],
    },
  ],
}

function resetForm() {
  formModel.name = ""
  formModel.description = ""
}

function populateForm(project: Project) {
  formModel.name = project.name
  formModel.description = project.description ?? ""
}

const { errorMessage, items: projects, loading, reload: loadProjects } = useAsyncList(
  () => projectsApi.list(),
  "Не удалось загрузить проекты",
)

const {
  close: closeModal,
  editingId: editingProjectId,
  openCreate: openCreateModal,
  openEdit: openEditModal,
  showModal,
} = useEntityModal<Project, number>({
  getId: (project) => project.id,
  populate: populateForm,
  reset: resetForm,
})

const columns: DataTableColumns<Project> = [
  { title: "ID", key: "id", width: 80 },
  { title: "Project", key: "name" },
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
    width: 300,
    render: (row) =>
      renderTableActions([
        { label: "Open releases", onClick: () => openReleases(row), tertiary: false, type: "primary" },
        { label: "Edit", onClick: () => openEditModal(row) },
        { label: "Delete", onClick: () => confirmDelete(row), type: "error" },
      ]),
  },
]

function handleModalClose() {
  closeModal(submitting.value)
}

function openReleases(project: Project) {
  void router.push({ name: "releases", params: { projectId: String(project.id) } })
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
      name: formModel.name.trim(),
      description: formModel.description.trim() || null,
    }

    if (editingProjectId.value === null) {
      await projectsApi.create(payload)
      message.success("Проект создан")
    } else {
      await projectsApi.update(editingProjectId.value, payload)
      message.success("Проект обновлен")
    }

    closeModal()
    await loadProjects()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Не удалось сохранить проект"
  } finally {
    submitting.value = false
  }
}

function confirmDelete(project: Project) {
  confirmDestructiveAction(dialog, {
    title: "Удалить проект",
    content: `Проект \"${project.name}\" будет удален, только если в нем нет релизов и тест-планов.`,
    onConfirm: async () => {
      try {
        await projectsApi.remove(project.id)
        message.success("Проект удален")
        await loadProjects()
      } catch (error) {
        errorMessage.value = error instanceof Error ? error.message : "Не удалось удалить проект"
      }
    },
  })
}

onMounted(() => {
  void loadProjects()
})
</script>

<template>
  <section class="projects-grid">
    <crud-page-card title="Projects" :error-message="errorMessage">
      <template #header-extra>
        <n-space>
          <n-button tertiary @click="loadProjects">Refresh</n-button>
          <n-button type="primary" @click="openCreateModal">Add project</n-button>
        </n-space>
      </template>

      <n-data-table
        :columns="columns"
        :data="projects"
        :loading="loading"
        :pagination="{ pageSize: 8 }"
        :bordered="false"
      />
    </crud-page-card>

    <entity-form-modal
      :show="showModal"
      :loading="submitting"
      :title="editingProjectId === null ? 'Add project' : 'Edit project'"
      :submit-label="editingProjectId === null ? 'Create project' : 'Save changes'"
      @close="handleModalClose"
      @submit="submitForm"
    >
      <n-form ref="formRef" :model="formModel" :rules="rules" label-placement="top">
        <n-form-item label="Name" path="name">
          <n-input v-model:value="formModel.name" placeholder="Например, Mobile App" />
        </n-form-item>
        <n-form-item label="Description">
          <n-input
            v-model:value="formModel.description"
            type="textarea"
            placeholder="Кратко опишите проект"
            :autosize="{ minRows: 4, maxRows: 7 }"
          />
        </n-form-item>
      </n-form>
    </entity-form-modal>
  </section>
</template>

<style scoped>
.projects-grid {
  display: grid;
}
</style>

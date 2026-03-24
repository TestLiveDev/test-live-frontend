<script setup lang="ts">
import { computed, h, onMounted, reactive, ref } from "vue"
import {
  NButton,
  NDataTable,
  NForm,
  NFormItem,
  NInput,
  NSelect,
  type DataTableColumns,
  type FormInst,
  type FormRules,
  useDialog,
  useMessage,
} from "naive-ui"
import { useRoute, useRouter } from "vue-router"

import { useAuthState } from "../auth"
import { CrudPageCard } from "../components/shared"
import { confirmDestructiveAction, useAsyncList } from "../composables"
import { projectMembersApi } from "../services/project-workspace"
import type { ProjectMember } from "../types"
import { formatDateTime, renderTableActions } from "../utils"

interface MemberFormModel {
  email: string
  role: string | null
}

const ROLE_OPTIONS = [
  { label: "Owner", value: "owner" },
  { label: "Manager", value: "manager" },
  { label: "Contributor", value: "contributor" },
  { label: "Viewer", value: "reviewer" },
]

const route = useRoute()
const router = useRouter()
const auth = useAuthState()
const dialog = useDialog()
const message = useMessage()

const submitting = ref(false)
const formRef = ref<FormInst | null>(null)

const formModel = reactive<MemberFormModel>({
  email: "",
  role: "reviewer",
})

const projectId = computed(() => Number(route.params.projectId))
const { errorMessage, items: members, loading, reload: loadMembers } = useAsyncList(
  () => projectMembersApi.list(projectId.value),
  "Не удалось загрузить участников",
)
const currentMember = computed(
  () => members.value.find((member) => member.email === auth.user?.email) ?? null,
)
const canManageMembers = computed(() => currentMember.value?.role === "owner")

const rules: FormRules = {
  email: [{ required: true, message: "Введите email пользователя", trigger: ["input", "blur"] }],
  role: [{ required: true, message: "Выберите роль", trigger: ["change", "blur"] }],
}

const columns = computed<DataTableColumns<ProjectMember>>(() => {
  const base: DataTableColumns<ProjectMember> = [
    {
      title: "Name",
      key: "full_name",
      render: (row) => row.full_name || row.email,
    },
    { title: "Email", key: "email" },
    {
      title: "Role",
      key: "role",
      render: (row) => {
        if (!canManageMembers.value) {
          return ROLE_OPTIONS.find((option) => option.value === row.role)?.label ?? row.role
        }

        return h(NSelect, {
          value: row.role,
          options: ROLE_OPTIONS,
          size: "small",
          style: "width: 160px",
          onUpdateValue: (value: string) => void changeRole(row, value),
        })
      },
    },
    {
      title: "Joined",
      key: "created_at",
      render: (row) => formatDateTime(row.created_at),
    },
  ]

  if (canManageMembers.value) {
    base.push({
      title: "Actions",
      key: "actions",
      width: 120,
      render: (row) => renderTableActions([{ label: "Remove", onClick: () => confirmRemove(row), type: "error" }]),
    })
  }

  return base
})

async function addMember() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  if (formModel.role === null) {
    return
  }

  submitting.value = true
  errorMessage.value = ""

  try {
    await projectMembersApi.create(projectId.value, {
      email: formModel.email.trim(),
      role: formModel.role,
    })
    formModel.email = ""
    formModel.role = "reviewer"
    message.success("Участник добавлен")
    await loadMembers()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Не удалось добавить участника"
  } finally {
    submitting.value = false
  }
}

async function changeRole(member: ProjectMember, role: string) {
  if (member.role === role) {
    return
  }

  try {
    await projectMembersApi.update(projectId.value, member.id_user, { role })
    message.success("Роль обновлена")
    await loadMembers()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Не удалось обновить роль"
    await loadMembers()
  }
}

function confirmRemove(member: ProjectMember) {
  confirmDestructiveAction(dialog, {
    title: "Удалить участника",
    content: `Пользователь \"${member.email}\" будет удален из проекта.`,
    onConfirm: async () => {
      try {
        await projectMembersApi.remove(projectId.value, member.id_user)
        message.success("Участник удален")
        await loadMembers()
      } catch (error) {
        errorMessage.value = error instanceof Error ? error.message : "Не удалось удалить участника"
      }
    },
  })
}

function goToReleases() {
  void router.push({ name: "releases", params: { projectId: String(projectId.value) } })
}

onMounted(() => {
  void loadMembers()
})
</script>

<template>
  <section class="members-grid">
    <crud-page-card title="Project members" :error-message="errorMessage">
      <template #header>
        <div class="members-header">
          <div>
            <h3>Project members</h3>
          </div>
          <n-button @click="goToReleases">Back to releases</n-button>
        </div>
      </template>

      <n-form
        v-if="canManageMembers"
        ref="formRef"
        :model="formModel"
        :rules="rules"
        label-placement="top"
        class="invite-form"
      >
        <n-form-item label="User email" path="email">
          <n-input v-model:value="formModel.email" placeholder="user@example.com" />
        </n-form-item>
        <n-form-item label="Role" path="role">
          <n-select v-model:value="formModel.role" :options="ROLE_OPTIONS" />
        </n-form-item>
        <n-form-item>
          <n-button type="primary" :loading="submitting" @click="addMember">
            Add to project
          </n-button>
        </n-form-item>
      </n-form>

      <n-data-table
        :columns="columns"
        :data="members"
        :loading="loading"
        :pagination="{ pageSize: 8 }"
        :bordered="false"
      />
    </crud-page-card>
  </section>
</template>

<style scoped>
.members-grid {
  display: grid;
}

.members-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
}

.members-header h3 {
  margin: 0;
}

.invite-form {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) 220px auto;
  gap: 16px;
  align-items: end;
  margin-bottom: 18px;
}

@media (max-width: 900px) {
  .members-header,
  .invite-form {
    grid-template-columns: 1fr;
    flex-direction: column;
    align-items: stretch;
  }
}
</style>

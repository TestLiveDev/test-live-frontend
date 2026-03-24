import { computed, ref, watch, type Ref } from "vue"

import { useAuthState } from "../auth"
import { projectMembersApi } from "../services/project-workspace"

export function useProjectPermissions(projectId: Ref<number>) {
  const auth = useAuthState()
  const role = ref<string | null>(null)
  const loadingRole = ref(false)

  async function loadRole() {
    if (!projectId.value || !auth.user) {
      role.value = null
      return
    }

    loadingRole.value = true

    try {
      const membership = await projectMembersApi.myRole(projectId.value)
      role.value = membership.role
    } catch {
      role.value = null
    } finally {
      loadingRole.value = false
    }
  }

  watch([projectId, () => auth.user?.id], () => {
    void loadRole()
  }, { immediate: true })

  const canWrite = computed(() =>
    role.value === "owner" || role.value === "manager" || role.value === "contributor",
  )
  const canDelete = computed(() => role.value === "owner" || role.value === "manager")
  const canManageMembers = computed(() => role.value === "owner")

  return {
    role,
    loadingRole,
    canWrite,
    canDelete,
    canManageMembers,
    reloadPermissions: loadRole,
  }
}

import { computed, onMounted, reactive, ref, watch } from "vue"
import { useDialog, useMessage } from "naive-ui"
import { useRoute, useRouter } from "vue-router"

import { confirmDestructiveAction, useBusyModal, useProjectPermissions } from "../../../composables"
import {
  createCaseFormValues,
  createNameDescriptionFormValues,
  filterByQuery,
  syncSelectedId,
  syncSelectedOptionValue,
} from "../../testing-workspace"
import {
  releaseScopeApi,
  resultAttachmentsApi,
  resultsApi,
  statusesApi,
} from "../../../services/execution"
import { releasesApi, testCasesApi, testPlansApi } from "../../../services/project-workspace"
import type {
  Release,
  ReleaseScope,
  ReleaseScopeCase,
  Status,
  TestCase,
  TestPlan,
  TestResultAttachment,
} from "../../../types"
import type { CaseFormValues, NameDescriptionFormValues } from "../../testing-workspace"

export interface ResultFormValues {
  id_status: number | null
  comment: string
  executed_by: string
}

export type CreatePlanValues = NameDescriptionFormValues
export type CreateCaseValues = CaseFormValues

export function getCaseStatusCode(testCase: ReleaseScopeCase): string {
  return testCase.result?.status?.code ?? "not-run"
}

export function getCaseStatusLabel(testCase: ReleaseScopeCase): string {
  return testCase.result?.status?.name ?? "Не запущен"
}

export function getStatusType(statusCode: string): "error" | "warning" | "success" | "default" {
  if (statusCode === "failed" || statusCode === "blocked") {
    return "error"
  }

  if (statusCode === "skipped") {
    return "warning"
  }

  if (statusCode === "passed") {
    return "success"
  }

  return "default"
}

export function getAttachmentSizeLabel(sizeBytes: number): string {
  if (sizeBytes < 1024) {
    return `${sizeBytes} B`
  }

  if (sizeBytes < 1024 * 1024) {
    return `${(sizeBytes / 1024).toFixed(1)} KB`
  }

  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`
}

export function useTestResults() {
  const route = useRoute()
  const router = useRouter()
  const message = useMessage()
  const dialog = useDialog()

  const projectId = computed(() => Number(route.params.projectId))
  const { canWrite, canDelete } = useProjectPermissions(projectId)

  const releases = ref<Release[]>([])
  const releaseScope = ref<ReleaseScope | null>(null)
  const resultStatuses = ref<Status[]>([])
  const loadingReleases = ref(false)
  const loadingScope = ref(false)
  const loadingAvailableCases = ref(false)
  const loadingAvailablePlans = ref(false)
  const savingResult = ref(false)
  const addingPlan = ref(false)
  const addingCase = ref(false)
  const creatingPlan = ref(false)
  const creatingCase = ref(false)
  const uploadingAttachment = ref(false)
  const removingAttachmentId = ref<number | null>(null)
  const errorMessage = ref("")
  const selectedReleaseId = ref<number | null>(null)
  const selectedPlanId = ref<number | null>(null)
  const selectedCaseId = ref<number | null>(null)
  const selectedStatusFilter = ref<string | null>(null)
  const planSearchQuery = ref("")
  const caseSearchQuery = ref("")
  const selectedPlanToAddId = ref<number | null>(null)
  const selectedCaseToAddId = ref<number | null>(null)
  const availablePlans = ref<TestPlan[]>([])
  const availablePlanCases = ref<TestCase[]>([])
  const pendingAttachments = ref<File[]>([])

  const resultForm = reactive<ResultFormValues>({
    id_status: null,
    comment: "",
    executed_by: "",
  })

  const {
    close: closeAddCaseModal,
    open: openAddCaseModalState,
    showModal: showAddCaseModal,
  } = useBusyModal(() => {
    selectedCaseToAddId.value = null
  })
  const {
    close: closeAddPlanModal,
    open: openAddPlanModalState,
    showModal: showAddPlanModal,
  } = useBusyModal(() => {
    selectedPlanToAddId.value = null
  })
  const {
    close: closeCreatePlanModal,
    open: openCreatePlanModal,
    showModal: showCreatePlanModal,
  } = useBusyModal()
  const {
    close: closeCreateCaseModal,
    open: openCreateCaseModalState,
    showModal: showCreateCaseModal,
  } = useBusyModal()

  const releaseOptions = computed(() =>
    releases.value.map((release) => ({
      label: release.name,
      value: release.id,
    })),
  )

  const resultStatusOptions = computed(() =>
    resultStatuses.value.map((status) => ({
      label: status.name,
      value: status.id,
    })),
  )

  const statusFilterOptions = computed(() => [
    { label: "All statuses", value: "all" },
    { label: "Не запущен", value: "not-run" },
    ...resultStatuses.value.map((status) => ({
      label: status.name,
      value: status.code,
    })),
  ])

  const selectedPlan = computed(() => {
    if (!releaseScope.value || selectedPlanId.value === null) {
      return null
    }

    return releaseScope.value.plans.find((plan) => plan.id === selectedPlanId.value) ?? null
  })

  const filteredPlans = computed(() =>
    filterByQuery(releaseScope.value?.plans ?? [], planSearchQuery.value, (plan) => [plan.name, plan.description]),
  )

  const visibleCases = computed(() => {
    if (!selectedPlan.value) {
      return []
    }

    return selectedPlan.value.cases.filter((testCase) => {
      const resultCode = getCaseStatusCode(testCase)

      if (
        selectedStatusFilter.value &&
        selectedStatusFilter.value !== "all" &&
        selectedStatusFilter.value !== resultCode
      ) {
        return false
      }

      return (
        filterByQuery([testCase], caseSearchQuery.value, (item) => [
          item.name,
          item.description,
          item.preconditions,
          item.postconditions,
          item.result?.comment,
          item.result?.executed_by,
        ]).length > 0
      )
    })
  })

  const selectedCase = computed(() => {
    if (selectedCaseId.value === null) {
      return null
    }

    return visibleCases.value.find((item) => item.id === selectedCaseId.value) ?? null
  })

  const availableCaseOptions = computed(() => {
    const assignedCaseIds = new Set(selectedPlan.value?.cases.map((item) => item.id) ?? [])

    return availablePlanCases.value
      .filter((testCase) => !assignedCaseIds.has(testCase.id))
      .map((testCase) => ({
        label: testCase.name,
        value: testCase.id,
      }))
  })

  const availablePlanOptions = computed(() => {
    const assignedPlanIds = new Set(releaseScope.value?.plans.map((plan) => plan.id) ?? [])

    return availablePlans.value
      .filter((plan) => !assignedPlanIds.has(plan.id))
      .map((plan) => ({
        label: plan.name,
        value: plan.id,
      }))
  })

  const createPlanInitialValues = computed(() => createNameDescriptionFormValues())
  const createCaseInitialValues = computed(() => createCaseFormValues())

  function syncSelectedPlan() {
    syncSelectedId(filteredPlans.value, selectedPlanId, (plan) => plan.id)
  }

  function syncSelectedCase() {
    syncSelectedId(visibleCases.value, selectedCaseId, (testCase) => testCase.id)
  }

  function syncSelectedCaseToAdd() {
    syncSelectedOptionValue(availableCaseOptions.value, selectedCaseToAddId)
  }

  function syncResultForm() {
    if (!selectedCase.value) {
      resultForm.id_status = null
      resultForm.comment = ""
      resultForm.executed_by = ""
      return
    }

    resultForm.id_status = selectedCase.value.result?.id_status ?? resultStatuses.value[0]?.id ?? null
    resultForm.comment = selectedCase.value.result?.comment ?? ""
    resultForm.executed_by = selectedCase.value.result?.executed_by ?? ""
  }

  async function loadReleases() {
    loadingReleases.value = true
    errorMessage.value = ""

    try {
      releases.value = await releasesApi.list(projectId.value)
      const routeReleaseId = Number(route.params.releaseId)

      if (Number.isFinite(routeReleaseId) && releases.value.some((release) => release.id === routeReleaseId)) {
        selectedReleaseId.value = routeReleaseId
      } else {
        selectedReleaseId.value = releases.value[0]?.id ?? null
      }
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось загрузить релизы"
    } finally {
      loadingReleases.value = false
    }
  }

  async function loadStatuses() {
    try {
      resultStatuses.value = await statusesApi.list("result")
      syncResultForm()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось загрузить статусы результатов"
    }
  }

  async function loadScope(releaseId: number) {
    loadingScope.value = true
    errorMessage.value = ""

    try {
      releaseScope.value = await releaseScopeApi.get(releaseId)
      syncSelectedPlan()
      syncSelectedCase()
      syncResultForm()
    } catch (error) {
      releaseScope.value = null
      selectedPlanId.value = null
      selectedCaseId.value = null
      errorMessage.value = error instanceof Error ? error.message : "Не удалось загрузить release scope"
    } finally {
      loadingScope.value = false
    }
  }

  async function loadAvailableCasesForPlan(planId: number) {
    loadingAvailableCases.value = true

    try {
      availablePlanCases.value = await testCasesApi.list(planId)
      syncSelectedCaseToAdd()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось загрузить доступные кейсы"
    } finally {
      loadingAvailableCases.value = false
    }
  }

  async function openAddPlanModal() {
    openAddPlanModalState()
    loadingAvailablePlans.value = true

    try {
      availablePlans.value = await testPlansApi.list(undefined, projectId.value)
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось загрузить доступные тест-планы"
    } finally {
      loadingAvailablePlans.value = false
    }
  }

  function openCreateCaseModal() {
    if (!selectedPlan.value) {
      return
    }

    openCreateCaseModalState()
  }

  async function addPlanToRelease() {
    if (!releaseScope.value || selectedPlanToAddId.value === null) {
      return
    }

    addingPlan.value = true
    errorMessage.value = ""

    try {
      const updatedScope = await releaseScopeApi.addPlan(releaseScope.value.release.id, selectedPlanToAddId.value)
      releaseScope.value = updatedScope
      selectedPlanId.value = selectedPlanToAddId.value
      syncSelectedPlan()
      syncSelectedCase()
      syncResultForm()
      closeAddPlanModal()
      message.success("Тест-план добавлен в релиз")
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось добавить тест-план в релиз"
    } finally {
      addingPlan.value = false
    }
  }

  async function createPlanInRelease(values: CreatePlanValues) {
    if (!releaseScope.value) {
      return
    }

    creatingPlan.value = true
    errorMessage.value = ""

    try {
      const createdPlan = await testPlansApi.create({
        id_project: releaseScope.value.release.id_project,
        name: values.name,
        description: values.description || null,
      })
      const updatedScope = await releaseScopeApi.addPlan(releaseScope.value.release.id, createdPlan.id)
      releaseScope.value = updatedScope
      selectedPlanId.value = createdPlan.id
      syncSelectedPlan()
      syncSelectedCase()
      syncResultForm()
      closeCreatePlanModal()
      message.success("Тест-план создан и добавлен в релиз")
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось создать тест-план"
    } finally {
      creatingPlan.value = false
    }
  }

  async function openAddCaseModal() {
    if (!selectedPlan.value) {
      return
    }

    openAddCaseModalState()
    await loadAvailableCasesForPlan(selectedPlan.value.id)
  }

  async function addCaseToRelease() {
    if (!releaseScope.value || selectedCaseToAddId.value === null) {
      return
    }

    addingCase.value = true
    errorMessage.value = ""

    try {
      const updatedScope = await releaseScopeApi.addCase(releaseScope.value.release.id, selectedCaseToAddId.value)
      releaseScope.value = updatedScope
      syncSelectedPlan()
      selectedCaseId.value = selectedCaseToAddId.value
      syncSelectedCase()
      syncResultForm()
      closeAddCaseModal()
      message.success("Тест-кейс добавлен в релиз")
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось добавить кейс в релиз"
    } finally {
      addingCase.value = false
    }
  }

  async function createCaseInRelease(values: CreateCaseValues) {
    if (!releaseScope.value || !selectedPlan.value) {
      return
    }

    creatingCase.value = true
    errorMessage.value = ""

    try {
      const createdCase = await testCasesApi.create({
        id_test_plan: selectedPlan.value.id,
        name: values.name,
        description: values.description || null,
        preconditions: values.preconditions || null,
        postconditions: values.postconditions || null,
      })
      const updatedScope = await releaseScopeApi.addCase(releaseScope.value.release.id, createdCase.id)
      releaseScope.value = updatedScope
      selectedCaseId.value = createdCase.id
      syncSelectedPlan()
      syncSelectedCase()
      syncResultForm()
      closeCreateCaseModal()
      message.success("Тест-кейс создан и добавлен в релиз")
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось создать тест-кейс"
    } finally {
      creatingCase.value = false
    }
  }

  function confirmRemoveCase(testCase: ReleaseScopeCase) {
    if (!releaseScope.value) {
      return
    }

    confirmDestructiveAction(dialog, {
      title: "Убрать тест-кейс из релиза",
      content: `Кейс "${testCase.name}" будет удален из текущего релиза вместе с сохраненным результатом выполнения для этого релиза.`,
      positiveText: "Убрать",
      onConfirm: async () => {
        try {
          await releaseScopeApi.removeCase(releaseScope.value!.release.id, testCase.id)
          message.success("Тест-кейс убран из релиза")
          await loadScope(releaseScope.value!.release.id)
        } catch (error) {
          errorMessage.value = error instanceof Error ? error.message : "Не удалось убрать кейс из релиза"
        }
      },
    })
  }

  function confirmRemovePlan(planId: number, planName: string) {
    if (!releaseScope.value) {
      return
    }

    confirmDestructiveAction(dialog, {
      title: "Убрать тест-план из релиза",
      content: `План "${planName}" будет удален из релиза вместе со всеми его кейсами и результатами этого релиза.`,
      positiveText: "Убрать",
      onConfirm: async () => {
        try {
          await releaseScopeApi.removePlan(releaseScope.value!.release.id, planId)
          message.success("Тест-план убран из релиза")
          await loadScope(releaseScope.value!.release.id)
        } catch (error) {
          errorMessage.value = error instanceof Error ? error.message : "Не удалось убрать тест-план из релиза"
        }
      },
    })
  }

  function queueAttachments(files: File[]) {
    if (!files.length || !selectedCase.value) {
      return
    }

    pendingAttachments.value = [...pendingAttachments.value, ...files]
  }

  function removePendingAttachment(index: number) {
    pendingAttachments.value = pendingAttachments.value.filter((_, fileIndex) => fileIndex !== index)
  }

  async function downloadAttachment(attachment: TestResultAttachment) {
    if (!selectedCase.value?.result) {
      return
    }

    try {
      const payload = await resultAttachmentsApi.getDownload(selectedCase.value.result.id, attachment.id)
      window.open(payload.url, "_blank", "noopener,noreferrer")
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось получить ссылку на файл"
    }
  }

  async function removeAttachment(attachment: TestResultAttachment) {
    if (!selectedCase.value?.result || !releaseScope.value) {
      return
    }

    removingAttachmentId.value = attachment.id
    errorMessage.value = ""

    try {
      await resultAttachmentsApi.remove(selectedCase.value.result.id, attachment.id)
      message.success("Файл удален")
      await loadScope(releaseScope.value.release.id)
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось удалить файл"
    } finally {
      removingAttachmentId.value = null
    }
  }

  async function saveResult(values: ResultFormValues) {
    if (!selectedCase.value || !releaseScope.value || values.id_status === null) {
      return
    }

    savingResult.value = true
    errorMessage.value = ""

    try {
      let savedResultId: number
      if (selectedCase.value.result) {
        const updatedResult = await resultsApi.update(selectedCase.value.result.id, {
          id_status: values.id_status,
          comment: values.comment || null,
          executed_by: values.executed_by || null,
        })
        savedResultId = updatedResult.id
      } else {
        const createdResult = await resultsApi.create({
          id_release: releaseScope.value.release.id,
          id_test_case: selectedCase.value.id,
          id_status: values.id_status,
          comment: values.comment || null,
          executed_by: values.executed_by || null,
        })
        savedResultId = createdResult.id
      }

      if (pendingAttachments.value.length) {
        uploadingAttachment.value = true
        for (const attachment of pendingAttachments.value) {
          await resultAttachmentsApi.upload(savedResultId, attachment)
        }
        pendingAttachments.value = []
        message.success("Результат и файлы сохранены")
      } else {
        message.success(selectedCase.value.result ? "Результат обновлен" : "Результат сохранен")
      }

      await loadScope(releaseScope.value.release.id)
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось сохранить результат"
    } finally {
      uploadingAttachment.value = false
      savingResult.value = false
    }
  }

  watch(selectedReleaseId, (releaseId) => {
    if (releaseId === null) {
      releaseScope.value = null
      selectedPlanId.value = null
      selectedCaseId.value = null
      return
    }

    if (String(route.params.releaseId ?? "") !== String(releaseId)) {
      void router.replace({
        name: "results",
        params: {
          projectId: String(route.params.projectId),
          releaseId: String(releaseId),
        },
      })
    }

    void loadScope(releaseId)
  })

  watch(
    () => route.params.releaseId,
    (releaseId) => {
      const nextReleaseId = Number(releaseId)
      if (Number.isFinite(nextReleaseId) && nextReleaseId !== selectedReleaseId.value) {
        selectedReleaseId.value = nextReleaseId
      }
    },
  )

  watch(
    () => route.params.projectId,
    () => {
      void loadReleases()
    },
  )

  watch(filteredPlans, syncSelectedPlan)
  watch(visibleCases, syncSelectedCase)
  watch(availableCaseOptions, syncSelectedCaseToAdd)
  watch(selectedPlan, syncSelectedCase)
  watch(selectedCase, () => {
    syncResultForm()
    pendingAttachments.value = []
  })

  onMounted(async () => {
    await Promise.all([loadStatuses(), loadReleases()])
  })

  return {
    addCaseToRelease,
    addPlanToRelease,
    addingCase,
    addingPlan,
    availableCaseOptions,
    availablePlanOptions,
    canDelete,
    canWrite,
    caseSearchQuery,
    closeAddCaseModal,
    closeAddPlanModal,
    closeCreateCaseModal,
    closeCreatePlanModal,
    confirmRemoveCase,
    confirmRemovePlan,
    createCaseInRelease,
    createCaseInitialValues,
    createPlanInRelease,
    createPlanInitialValues,
    creatingCase,
    creatingPlan,
    downloadAttachment,
    errorMessage,
    filteredPlans,
    getAttachmentSizeLabel,
    getCaseStatusCode,
    getCaseStatusLabel,
    getStatusType,
    loadingAvailableCases,
    loadingAvailablePlans,
    loadingReleases,
    loadingScope,
    openAddCaseModal,
    openAddPlanModal,
    openCreateCaseModal,
    openCreatePlanModal,
    pendingAttachments,
    planSearchQuery,
    queueAttachments,
    releaseOptions,
    releaseScope,
    releases,
    removeAttachment,
    removePendingAttachment,
    removingAttachmentId,
    resultForm,
    resultStatusOptions,
    saveResult,
    savingResult,
    selectedCase,
    selectedCaseId,
    selectedCaseToAddId,
    selectedPlan,
    selectedPlanId,
    selectedPlanToAddId,
    selectedReleaseId,
    selectedStatusFilter,
    showAddCaseModal,
    showAddPlanModal,
    showCreateCaseModal,
    showCreatePlanModal,
    statusFilterOptions,
    uploadingAttachment,
    visibleCases,
  }
}

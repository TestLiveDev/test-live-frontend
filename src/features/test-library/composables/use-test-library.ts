import { computed, ref, watch } from "vue"
import { useDialog, useMessage } from "naive-ui"
import { useRoute, useRouter } from "vue-router"

import { useBusyModal, useEntityModal, useProjectPermissions } from "../../../composables"
import {
  createNameDescriptionFormValues,
  filterByQuery,
  syncSelectedId,
} from "../../testing-workspace"
import { testCasesApi, testPlansApi } from "../../../services/project-workspace"
import type { TestCase, TestPlan } from "../../../types"
import type { CaseFormValues, NameDescriptionFormValues } from "../../testing-workspace"

export type TestPlanFormValues = NameDescriptionFormValues
export type TestCaseFormValues = CaseFormValues

export function useTestLibrary() {
  const route = useRoute()
  const router = useRouter()
  const dialog = useDialog()
  const message = useMessage()

  const projectId = computed(() => Number(route.params.projectId))
  const { canWrite, canDelete } = useProjectPermissions(projectId)

  const testPlans = ref<TestPlan[]>([])
  const testCases = ref<TestCase[]>([])
  const loadingPlans = ref(false)
  const loadingCases = ref(false)
  const errorMessage = ref("")
  const selectedPlanId = ref<number | null>(null)
  const selectedCaseId = ref<number | null>(null)
  const planSearchQuery = ref("")
  const caseSearchQuery = ref("")

  const submittingPlan = ref(false)
  const submittingCase = ref(false)
  const savingSelectedCase = ref(false)

  const selectedPlan = computed(() =>
    testPlans.value.find((plan) => plan.id === selectedPlanId.value) ?? null,
  )

  const filteredPlans = computed(() => {
    return filterByQuery(testPlans.value, planSearchQuery.value, (plan) => [plan.name, plan.description])
  })

  const visibleCases = computed(() => {
    return filterByQuery(testCases.value, caseSearchQuery.value, (testCase) => [
        testCase.name,
        testCase.description,
        testCase.preconditions,
        testCase.postconditions,
      ])
  })

  const selectedCase = computed(() =>
    visibleCases.value.find((testCase) => testCase.id === selectedCaseId.value) ?? null,
  )

  const editingPlan = computed(() =>
    testPlans.value.find((plan) => plan.id === editingPlanId.value) ?? null,
  )

  const {
    close: closePlanModal,
    editingId: editingPlanId,
    openCreate: openCreatePlanModal,
    openEdit: openEditPlanModal,
    showModal: showPlanModal,
  } = useEntityModal<TestPlan, number>({
    getId: (plan) => plan.id,
    populate: () => undefined,
    reset: () => undefined,
  })

  const {
    close: closeCaseModal,
    open: openCreateCaseModal,
    showModal: showCaseModal,
  } = useBusyModal()

  const planModalTitle = computed(() =>
    editingPlanId.value === null ? "Add test plan" : "Edit test plan",
  )

  const planModalSubmitLabel = computed(() =>
    editingPlanId.value === null ? "Create test plan" : "Save changes",
  )

  const planModalInitialValues = computed<TestPlanFormValues>(() => {
    if (!editingPlan.value) {
      return createNameDescriptionFormValues()
    }

    return {
      name: editingPlan.value.name,
      description: editingPlan.value.description ?? "",
    }
  })

  function syncSelectedPlan() {
    syncSelectedId(filteredPlans.value, selectedPlanId, (plan) => plan.id)
  }

  function syncSelectedCase() {
    syncSelectedId(visibleCases.value, selectedCaseId, (testCase) => testCase.id)
  }

  async function loadTestPlans() {
    loadingPlans.value = true
    errorMessage.value = ""

    try {
      testPlans.value = await testPlansApi.list(undefined, projectId.value)
      syncSelectedPlan()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось загрузить тест-планы"
    } finally {
      loadingPlans.value = false
    }
  }

  async function loadTestCases() {
    if (selectedPlanId.value === null) {
      testCases.value = []
      selectedCaseId.value = null
      return
    }

    loadingCases.value = true
    errorMessage.value = ""

    try {
      testCases.value = await testCasesApi.list(selectedPlanId.value)
      syncSelectedCase()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось загрузить тест-кейсы"
    } finally {
      loadingCases.value = false
    }
  }

  function openEditSelectedPlanModal() {
    if (!selectedPlan.value) {
      return
    }

    openEditPlanModal(selectedPlan.value)
  }

  async function submitPlanForm(values: TestPlanFormValues) {
    submittingPlan.value = true
    errorMessage.value = ""

    try {
      if (editingPlanId.value === null) {
        const createdPlan = await testPlansApi.create({
          id_project: projectId.value,
          name: values.name,
          description: values.description || null,
        })
        selectedPlanId.value = createdPlan.id
        message.success("Тест-план создан")
      } else {
        await testPlansApi.update(editingPlanId.value, {
          name: values.name,
          description: values.description || null,
        })
        message.success("Тест-план обновлен")
      }

      closePlanModal()
      await loadTestPlans()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось сохранить тест-план"
    } finally {
      submittingPlan.value = false
    }
  }

  function confirmDeletePlan(planId: number, planName: string) {
    dialog.warning({
      title: "Удалить тест-план",
      content: `Тест-план \"${planName}\" будет удален без возможности восстановления.`,
      positiveText: "Удалить",
      negativeText: "Отмена",
      onPositiveClick: async () => {
        try {
          await testPlansApi.remove(planId)
          message.success("Тест-план удален")
          await loadTestPlans()
          await loadTestCases()
        } catch (error) {
          errorMessage.value = error instanceof Error ? error.message : "Не удалось удалить тест-план"
        }
      },
    })
  }

  function openCreateCaseEntryModal() {
    if (!selectedPlan.value) {
      return
    }

    openCreateCaseModal()
  }

  async function submitCaseForm(values: TestCaseFormValues) {
    if (selectedPlan.value === null) {
      return
    }

    submittingCase.value = true
    errorMessage.value = ""

    try {
      const createdCase = await testCasesApi.create({
        id_test_plan: selectedPlan.value.id,
        name: values.name,
        description: values.description || null,
        preconditions: values.preconditions || null,
        postconditions: values.postconditions || null,
      })
      selectedCaseId.value = createdCase.id
      message.success("Тест-кейс создан")

      closeCaseModal()
      await loadTestCases()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось сохранить тест-кейс"
    } finally {
      submittingCase.value = false
    }
  }

  function confirmDeleteCase(testCase: TestCase) {
    dialog.warning({
      title: "Удалить тест-кейс",
      content: `Тест-кейс \"${testCase.name}\" будет удален без возможности восстановления.`,
      positiveText: "Удалить",
      negativeText: "Отмена",
      onPositiveClick: async () => {
        try {
          await testCasesApi.remove(testCase.id)
          message.success("Тест-кейс удален")
          await loadTestCases()
        } catch (error) {
          errorMessage.value = error instanceof Error ? error.message : "Не удалось удалить тест-кейс"
        }
      },
    })
  }

  async function saveSelectedCase(values: TestCaseFormValues) {
    if (!selectedCase.value) {
      return
    }

    savingSelectedCase.value = true
    errorMessage.value = ""

    try {
      await testCasesApi.update(selectedCase.value.id, {
        name: values.name,
        description: values.description || null,
        preconditions: values.preconditions || null,
        postconditions: values.postconditions || null,
      })
      message.success("Тест-кейс обновлен")
      await loadTestCases()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : "Не удалось сохранить тест-кейс"
    } finally {
      savingSelectedCase.value = false
    }
  }

  function goToReleases() {
    void router.push({ name: "releases", params: { projectId: String(route.params.projectId) } })
  }

  watch(selectedPlanId, () => {
    void loadTestCases()
  })

  watch(visibleCases, () => {
    syncSelectedCase()
  })

  watch(filteredPlans, () => {
    syncSelectedPlan()
  })

  watch(
    () => route.params.projectId,
    async () => {
      await loadTestPlans()
      await loadTestCases()
    },
  )

  void loadTestPlans().then(loadTestCases)

  return {
    canDelete,
    canWrite,
    caseSearchQuery,
    closeCaseModal,
    closePlanModal,
    confirmDeleteCase,
    confirmDeletePlan,
    editingPlanId,
    errorMessage,
    filteredPlans,
    goToReleases,
    loadingCases,
    loadingPlans,
    openCreateCaseModal: openCreateCaseEntryModal,
    openCreatePlanModal,
    openEditPlanModal: openEditSelectedPlanModal,
    planModalInitialValues,
    planModalSubmitLabel,
    planModalTitle,
    planSearchQuery,
    saveSelectedCase,
    savingSelectedCase,
    selectedCase,
    selectedCaseId,
    selectedPlan,
    selectedPlanId,
    showCaseModal,
    showPlanModal,
    submitCaseForm,
    submitPlanForm,
    submittingCase,
    submittingPlan,
    testCases,
    testPlans,
    visibleCases,
  }
}

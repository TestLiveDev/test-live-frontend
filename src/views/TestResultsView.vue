<script setup lang="ts">
import { SelectionModal } from "../components/shared"
import CaseModal from "../features/test-library/components/CaseModal.vue"
import PlanModal from "../features/test-library/components/PlanModal.vue"
import CaseDetail from "../features/test-results/components/CaseDetail.vue"
import CasesPanel from "../features/test-results/components/CasesPanel.vue"
import Hero from "../features/test-results/components/Hero.vue"
import PlansPanel from "../features/test-results/components/PlansPanel.vue"
import { useTestResults } from "../features/test-results/composables/use-test-results"

const {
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
  removeAttachment,
  removePendingAttachment,
  removingAttachmentId,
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
} = useTestResults()
</script>

<template>
  <section class="execution-grid">
    <Hero
      :error-message="errorMessage"
      :loading-releases="loadingReleases"
      :release-options="releaseOptions"
      :release-scope="releaseScope"
      :selected-release-id="selectedReleaseId"
      @update:selected-release-id="selectedReleaseId = $event"
    />

    <div class="workspace-grid">
      <PlansPanel
        :can-delete="canDelete"
        :can-write="canWrite"
        :loading="loadingScope"
        :plans="filteredPlans"
        :release-scope="releaseScope"
        :search-query="planSearchQuery"
        :selected-plan-id="selectedPlanId"
        @add-existing="openAddPlanModal"
        @create="openCreatePlanModal"
        @delete="confirmRemovePlan"
        @select="selectedPlanId = $event"
        @update:search-query="planSearchQuery = $event"
      />

      <CasesPanel
        :can-delete="canDelete"
        :can-write="canWrite"
        :get-case-status-code="getCaseStatusCode"
        :get-case-status-label="getCaseStatusLabel"
        :get-status-type="getStatusType"
        :loading="loadingScope"
        :search-query="caseSearchQuery"
        :selected-case-id="selectedCaseId"
        :selected-plan="selectedPlan"
        :selected-status-filter="selectedStatusFilter"
        :status-filter-options="statusFilterOptions"
        :test-cases="visibleCases"
        @add-existing="openAddCaseModal"
        @create="openCreateCaseModal"
        @delete="confirmRemoveCase"
        @select="selectedCaseId = $event"
        @update:search-query="caseSearchQuery = $event"
        @update:selected-status-filter="selectedStatusFilter = $event"
      />

      <CaseDetail
        :can-delete="canDelete"
        :can-write="canWrite"
        :download-attachment="downloadAttachment"
        :error-message="errorMessage"
        :get-attachment-size-label="getAttachmentSizeLabel"
        :get-case-status-code="getCaseStatusCode"
        :get-case-status-label="getCaseStatusLabel"
        :get-status-type="getStatusType"
        :pending-attachments="pendingAttachments"
        :remove-attachment="removeAttachment"
        :remove-pending-attachment="removePendingAttachment"
        :removing-attachment-id="removingAttachmentId"
        :result-status-options="resultStatusOptions"
        :saving="savingResult"
        :selected-case="selectedCase"
        :selected-plan-name="selectedPlan?.name ?? null"
        :uploading-attachment="uploadingAttachment"
        @delete="confirmRemoveCase"
        @queue-files="queueAttachments"
        @save="saveResult"
      />
    </div>

    <selection-modal
      :show="showAddCaseModal"
      :loading="loadingAvailableCases || addingCase"
      title="Add test case to release"
      :description="`Добавьте в релиз существующий кейс из тест-плана '${selectedPlan?.name ?? '-'}'.`"
      empty-description="Все кейсы выбранного плана уже добавлены в релиз."
      :options="availableCaseOptions"
      placeholder="Выберите тест-кейс"
      :value="selectedCaseToAddId"
      submit-label="Add to release"
      :submit-disabled="selectedCaseToAddId === null || !availableCaseOptions.length"
      @close="closeAddCaseModal"
      @submit="addCaseToRelease"
      @update:value="selectedCaseToAddId = $event"
    />

    <selection-modal
      :show="showAddPlanModal"
      :loading="loadingAvailablePlans || addingPlan"
      title="Add test plan to release"
      description="Добавьте в релиз библиотечный тест-план вместе со всеми его кейсами."
      empty-description="Все доступные тест-планы уже добавлены в релиз."
      :options="availablePlanOptions"
      placeholder="Выберите тест-план"
      :value="selectedPlanToAddId"
      submit-label="Add to release"
      :submit-disabled="selectedPlanToAddId === null || !availablePlanOptions.length"
      @close="closeAddPlanModal"
      @submit="addPlanToRelease"
      @update:value="selectedPlanToAddId = $event"
    />

    <PlanModal
      :show="showCreatePlanModal"
      :loading="creatingPlan"
      title="Create test plan in release"
      submit-label="Create and add"
      :initial-values="createPlanInitialValues"
      @close="closeCreatePlanModal"
      @submit="createPlanInRelease"
    />

    <CaseModal
      :show="showCreateCaseModal"
      :loading="creatingCase"
      title="Create test case in release"
      submit-label="Create and add"
      :initial-values="createCaseInitialValues"
      @close="closeCreateCaseModal"
      @submit="createCaseInRelease"
    />
  </section>
</template>

<style scoped>
.execution-grid {
  display: grid;
  gap: 20px;
}

.workspace-grid {
  display: grid;
  grid-template-columns: minmax(280px, 0.78fr) minmax(320px, 0.98fr) minmax(0, 1.24fr);
  align-items: start;
  gap: 18px;
}

@media (max-width: 1080px) {
  .workspace-grid {
    grid-template-columns: 1fr;
  }
}
</style>

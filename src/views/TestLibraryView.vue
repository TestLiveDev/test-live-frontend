<script setup lang="ts">
import CaseDetail from "../features/test-library/components/CaseDetail.vue"
import CaseModal from "../features/test-library/components/CaseModal.vue"
import CasesPanel from "../features/test-library/components/CasesPanel.vue"
import PlanModal from "../features/test-library/components/PlanModal.vue"
import PlansPanel from "../features/test-library/components/PlansPanel.vue"
import { useTestLibrary } from "../features/test-library/composables/use-test-library"

const {
  canDelete,
  canWrite,
  caseSearchQuery,
  closeCaseModal,
  closePlanModal,
  confirmDeleteCase,
  confirmDeletePlan,
  errorMessage,
  filteredPlans,
  goToReleases,
  loadingCases,
  loadingPlans,
  openCreateCaseModal,
  openCreatePlanModal,
  openEditPlanModal,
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
} = useTestLibrary()
</script>

<template>
  <section class="library-grid">
    <div class="workspace-grid">
      <PlansPanel
        :can-delete="canDelete"
        :can-write="canWrite"
        :error-message="errorMessage"
        :loading="loadingPlans"
        :plans="filteredPlans"
        :search-query="planSearchQuery"
        :selected-plan-id="selectedPlanId"
        :total-plans="testPlans.length"
        @back="goToReleases"
        @create="openCreatePlanModal"
        @delete="confirmDeletePlan"
        @edit="openEditPlanModal"
        @select="selectedPlanId = $event"
        @update:search-query="planSearchQuery = $event"
      />

      <CasesPanel
        :can-delete="canDelete"
        :can-write="canWrite"
        :loading="loadingCases"
        :search-query="caseSearchQuery"
        :selected-case-id="selectedCaseId"
        :selected-plan="selectedPlan"
        :test-cases="visibleCases"
        :total-cases="selectedPlan ? testCases.length : 0"
        @create="openCreateCaseModal"
        @delete="confirmDeleteCase"
        @select="selectedCaseId = $event"
        @update:search-query="caseSearchQuery = $event"
      />

      <CaseDetail
        :can-delete="canDelete"
        :can-write="canWrite"
        :saving="savingSelectedCase"
        :selected-case="selectedCase"
        :selected-plan-name="selectedPlan?.name ?? null"
        @delete="confirmDeleteCase"
        @save="saveSelectedCase"
      />
    </div>

    <PlanModal
      :show="showPlanModal"
      :loading="submittingPlan"
      :title="planModalTitle"
      :submit-label="planModalSubmitLabel"
      :initial-values="planModalInitialValues"
      @close="closePlanModal"
      @submit="submitPlanForm"
    />

    <CaseModal
      :show="showCaseModal"
      :loading="submittingCase"
      @close="closeCaseModal"
      @submit="submitCaseForm"
    />
  </section>
</template>

<style scoped>
.library-grid {
  display: grid;
}

.workspace-grid {
  display: grid;
  grid-template-columns: minmax(280px, 0.8fr) minmax(320px, 1fr) minmax(360px, 1.1fr);
  gap: 20px;
  align-items: start;
}

@media (max-width: 1080px) {
  .workspace-grid {
    grid-template-columns: 1fr;
  }
}
</style>

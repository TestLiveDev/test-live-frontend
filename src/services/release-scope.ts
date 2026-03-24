import type { ReleaseScope } from "../types/release-scope"

import { request } from "./http"

export const releaseScopeApi = {
  get(releaseId: number): Promise<ReleaseScope> {
    return request<ReleaseScope>(`/releases/${releaseId}/scope`)
  },

  addCase(releaseId: number, testCaseId: number): Promise<ReleaseScope> {
    return request<ReleaseScope>(`/releases/${releaseId}/test-cases`, {
      method: "POST",
      body: JSON.stringify({ id_test_case: testCaseId }),
    })
  },

  addPlan(releaseId: number, testPlanId: number): Promise<ReleaseScope> {
    return request<ReleaseScope>(`/releases/${releaseId}/test-plans`, {
      method: "POST",
      body: JSON.stringify({ id_test_plan: testPlanId }),
    })
  },

  removeCase(releaseId: number, testCaseId: number): Promise<void> {
    return request<void>(`/releases/${releaseId}/test-cases/${testCaseId}`, {
      method: "DELETE",
    })
  },

  removePlan(releaseId: number, testPlanId: number): Promise<void> {
    return request<void>(`/releases/${releaseId}/test-plans/${testPlanId}`, {
      method: "DELETE",
    })
  },
}

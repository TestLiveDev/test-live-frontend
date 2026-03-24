import type { TestPlan, TestPlanCreate, TestPlanUpdate } from "../types"

import { createCrudApi } from "./rest"

const testPlansCrudApi = createCrudApi<TestPlan, TestPlanCreate, TestPlanUpdate>("/test-plans")

export const testPlansApi = {
  ...testPlansCrudApi,
  list(releaseId?: number | null, projectId?: number | null): Promise<TestPlan[]> {
    return testPlansCrudApi.list({
      project_id: projectId,
      release_id: releaseId,
    })
  },
}

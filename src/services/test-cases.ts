import type { TestCase, TestCaseCreate, TestCaseUpdate } from "../types"

import { createCrudApi } from "./rest"

const testCasesCrudApi = createCrudApi<TestCase, TestCaseCreate, TestCaseUpdate>("/test-cases")

export const testCasesApi = {
  ...testCasesCrudApi,
  list(testPlanId?: number | null): Promise<TestCase[]> {
    return testCasesCrudApi.list({ test_plan_id: testPlanId })
  },
}

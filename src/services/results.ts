import type { TestResult, TestResultCreate, TestResultUpdate } from "../types"

import { createCrudApi } from "./rest"

const resultsCrudApi = createCrudApi<TestResult, TestResultCreate, TestResultUpdate>("/results")

export const resultsApi = {
  ...resultsCrudApi,
  list(filters?: { releaseId?: number | null; testCaseId?: number | null }): Promise<TestResult[]> {
    return resultsCrudApi.list({
      release_id: filters?.releaseId,
      test_case_id: filters?.testCaseId,
    })
  },
}

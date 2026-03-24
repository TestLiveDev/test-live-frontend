import type { Release } from "./release"
import type { Status } from "./status"
import type { TestResult } from "./test-result"

export interface ReleaseScopeStep {
  id: number
  id_test_case: number
  order_num: number
  name: string
  expected_result: string | null
}

export interface ReleaseScopeCase {
  id: number
  id_test_plan: number
  id_priority: number
  name: string
  description: string | null
  preconditions: string | null
  postconditions: string | null
  priority?: Status
  steps: ReleaseScopeStep[]
  result: TestResult | null
}

export interface ReleaseScopePlan {
  id: number
  name: string
  description: string | null
  total_cases: number
  passed: number
  failed: number
  blocked: number
  skipped: number
  not_run: number
  cases: ReleaseScopeCase[]
}

export interface ReleaseScope {
  release: Release
  total_cases: number
  passed: number
  failed: number
  blocked: number
  skipped: number
  not_run: number
  pass_rate: number
  plans: ReleaseScopePlan[]
}

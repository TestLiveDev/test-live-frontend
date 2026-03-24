import type { Status } from "./status"

export interface TestCase {
  id: number
  id_test_plan: number
  id_priority: number
  name: string
  description: string | null
  preconditions: string | null
  postconditions: string | null
  priority?: Status
  created_at: string
  updated_at: string
}

export interface TestCaseCreate {
  id_test_plan: number
  id_priority?: number | null
  name: string
  description: string | null
  preconditions: string | null
  postconditions: string | null
}

export interface TestCaseUpdate {
  id_priority?: number | null
  name?: string
  description?: string | null
  preconditions?: string | null
  postconditions?: string | null
}

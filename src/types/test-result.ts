import type { Status } from "./status"
import type { TestResultAttachment } from "./test-result-attachment"

export interface TestResult {
  id: number
  id_test_case: number
  id_release: number
  id_status: number
  comment: string | null
  executed_by: string | null
  executed_at: string
  status?: Status
  attachments: TestResultAttachment[]
}

export interface TestResultCreate {
  id_test_case: number
  id_release: number
  id_status: number
  comment: string | null
  executed_by: string | null
}

export interface TestResultUpdate {
  id_status?: number
  comment?: string | null
  executed_by?: string | null
}

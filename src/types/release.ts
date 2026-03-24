import type { Status } from "./status"

export interface Release {
  id: number
  id_project: number
  id_status: number
  name: string
  description: string | null
  created_at: string
  updated_at: string
  status?: Status
}

export interface ReleaseCreate {
  id_project?: number
  name: string
  description: string | null
}

export interface ReleaseUpdate {
  name?: string
  description?: string | null
  id_status?: number
}

export interface StatusStat {
  status_id: number
  status_code: string
  status_name: string
  count: number
}

export interface ReleaseStats {
  release_id: number
  total_cases: number
  passed: number
  failed: number
  blocked: number
  skipped: number
  not_run: number
  pass_rate: number
  status_breakdown: StatusStat[]
}

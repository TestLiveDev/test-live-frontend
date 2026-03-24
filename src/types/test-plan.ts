export interface TestPlan {
  id: number
  id_project: number
  name: string
  description: string | null
  created_at: string
  updated_at: string
}

export interface TestPlanCreate {
  id_project?: number
  name: string
  description: string | null
}

export interface TestPlanUpdate {
  name?: string
  description?: string | null
}

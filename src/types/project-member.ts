export interface ProjectMember {
  id: number
  id_project: number
  id_user: number
  role: string
  created_at: string
  updated_at: string
  email: string
  full_name: string | null
}

export interface ProjectMemberCreate {
  email: string
  role: string
}

export interface ProjectMemberUpdate {
  role: string
}

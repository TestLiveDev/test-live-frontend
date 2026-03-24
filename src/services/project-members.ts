import type {
  ProjectMember,
  ProjectMemberCreate,
  ProjectMemberUpdate,
} from "../types"

import { request } from "./http"
import { withQuery } from "./rest"

export const projectMembersApi = {
  myRole(projectId: number): Promise<{ id_project: number; id_user: number; role: string }> {
    return request<{ id_project: number; id_user: number; role: string }>(
      `/projects/${projectId}/members/me`,
    )
  },

  list(projectId: number): Promise<ProjectMember[]> {
    return request<ProjectMember[]>(withQuery(`/projects/${projectId}/members`))
  },

  create(projectId: number, payload: ProjectMemberCreate): Promise<ProjectMember> {
    return request<ProjectMember>(`/projects/${projectId}/members`, {
      method: "POST",
      body: JSON.stringify(payload),
    })
  },

  update(projectId: number, userId: number, payload: ProjectMemberUpdate): Promise<ProjectMember> {
    return request<ProjectMember>(`/projects/${projectId}/members/${userId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    })
  },

  remove(projectId: number, userId: number): Promise<void> {
    return request<void>(`/projects/${projectId}/members/${userId}`, {
      method: "DELETE",
    })
  },
}

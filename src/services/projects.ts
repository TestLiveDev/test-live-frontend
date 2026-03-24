import type { Project, ProjectCreate, ProjectUpdate } from "../types"

import { createCrudApi } from "./rest"

export const projectsApi = createCrudApi<Project, ProjectCreate, ProjectUpdate>("/projects")

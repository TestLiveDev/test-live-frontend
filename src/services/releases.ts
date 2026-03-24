import type { Release, ReleaseCreate, ReleaseUpdate } from "../types"

import { createCrudApi } from "./rest"

const releasesCrudApi = createCrudApi<Release, ReleaseCreate, ReleaseUpdate>("/releases")

export const releasesApi = {
  ...releasesCrudApi,
  list(projectId?: number | null): Promise<Release[]> {
    return releasesCrudApi.list({ project_id: projectId })
  },
}

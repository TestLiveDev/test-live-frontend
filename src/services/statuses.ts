import type { Status } from "../types"

import { request } from "./http"
import { withQuery } from "./rest"

export const statusesApi = {
  list(category?: string): Promise<Status[]> {
    return request<Status[]>(withQuery("/statuses", { category }))
  },
}

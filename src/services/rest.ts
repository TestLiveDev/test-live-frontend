import { request } from "./http"

export type QueryValue = string | number | boolean | null | undefined

export function withQuery(path: string, query?: Record<string, QueryValue>): string {
  if (!query) {
    return path
  }

  const params = new URLSearchParams()

  for (const [key, value] of Object.entries(query)) {
    if (value === null || value === undefined || value === "") {
      continue
    }

    params.set(key, String(value))
  }

  const search = params.toString()
  return search ? `${path}?${search}` : path
}

export function createCrudApi<TEntity, TCreate, TUpdate>(basePath: string) {
  return {
    create(payload: TCreate): Promise<TEntity> {
      return request<TEntity>(basePath, {
        method: "POST",
        body: JSON.stringify(payload),
      })
    },

    list(query?: Record<string, QueryValue>): Promise<TEntity[]> {
      return request<TEntity[]>(withQuery(basePath, query))
    },

    remove(entityId: number): Promise<void> {
      return request<void>(`${basePath}/${entityId}`, {
        method: "DELETE",
      })
    },

    update(entityId: number, payload: TUpdate): Promise<TEntity> {
      return request<TEntity>(`${basePath}/${entityId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      })
    },
  }
}

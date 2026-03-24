import type { Ref } from "vue"

export interface NameDescriptionFormValues {
  name: string
  description: string
}

export interface CaseFormValues extends NameDescriptionFormValues {
  preconditions: string
  postconditions: string
}

export function createNameDescriptionFormValues(): NameDescriptionFormValues {
  return {
    name: "",
    description: "",
  }
}

export function createCaseFormValues(): CaseFormValues {
  return {
    ...createNameDescriptionFormValues(),
    preconditions: "",
    postconditions: "",
  }
}

export function filterByQuery<T>(
  items: T[],
  query: string,
  getSearchParts: (item: T) => Array<string | null | undefined>,
): T[] {
  const normalizedQuery = query.trim().toLowerCase()

  if (!normalizedQuery) {
    return items
  }

  return items.filter((item) => {
    const haystack = getSearchParts(item).filter(Boolean).join(" ").toLowerCase()
    return haystack.includes(normalizedQuery)
  })
}

export function syncSelectedId<T>(
  items: T[],
  selectedId: Ref<number | null>,
  getId: (item: T) => number,
) {
  if (!items.length) {
    selectedId.value = null
    return
  }

  if (selectedId.value !== null && items.some((item) => getId(item) === selectedId.value)) {
    return
  }

  selectedId.value = getId(items[0])
}

export function syncSelectedOptionValue(
  options: Array<{ value: number }>,
  selectedValue: Ref<number | null>,
) {
  if (selectedValue.value !== null && options.some((option) => option.value === selectedValue.value)) {
    return
  }

  selectedValue.value = options[0]?.value ?? null
}

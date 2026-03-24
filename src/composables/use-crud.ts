import { ref } from "vue"
import type { DialogApi } from "naive-ui"

export function useAsyncList<T>(loadItems: () => Promise<T[]>, fallbackMessage: string) {
  const items = ref<T[]>([])
  const loading = ref(false)
  const errorMessage = ref("")

  async function reload() {
    loading.value = true
    errorMessage.value = ""

    try {
      items.value = await loadItems()
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : fallbackMessage
    } finally {
      loading.value = false
    }
  }

  return {
    errorMessage,
    items,
    loading,
    reload,
  }
}

export function useEntityModal<TItem, TId>(options: {
  getId: (item: TItem) => TId
  reset: () => void
  populate: (item: TItem) => void
}) {
  const editingId = ref<TId | null>(null)
  const showModal = ref(false)

  function openCreate() {
    options.reset()
    editingId.value = null
    showModal.value = true
  }

  function openEdit(item: TItem) {
    editingId.value = options.getId(item)
    options.populate(item)
    showModal.value = true
  }

  function close(isBusy = false) {
    if (isBusy) {
      return false
    }

    options.reset()
    editingId.value = null
    showModal.value = false
    return true
  }

  return {
    close,
    editingId,
    openCreate,
    openEdit,
    showModal,
  }
}

export function useBusyModal(reset?: () => void) {
  const showModal = ref(false)

  function open() {
    reset?.()
    showModal.value = true
  }

  function close(isBusy = false) {
    if (isBusy) {
      return false
    }

    showModal.value = false
    reset?.()
    return true
  }

  return {
    close,
    open,
    showModal,
  }
}

export function confirmDestructiveAction(dialog: DialogApi, options: {
  title: string
  content: string
  positiveText?: string
  negativeText?: string
  onConfirm: () => Promise<void>
}) {
  dialog.warning({
    title: options.title,
    content: options.content,
    positiveText: options.positiveText ?? "Удалить",
    negativeText: options.negativeText ?? "Отмена",
    onPositiveClick: options.onConfirm,
  })
}

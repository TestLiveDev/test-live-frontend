import { h } from "vue"
import { NButton, NSpace } from "naive-ui"

export interface TableAction {
  disabled?: boolean
  label: string
  onClick: () => void
  tertiary?: boolean
  type?: "default" | "primary" | "error" | "warning" | "success"
}

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString()
}

export function renderTableActions(actions: TableAction[]) {
  return h(
    NSpace,
    { size: 8 },
    {
      default: () =>
        actions.map((action) =>
          h(
            NButton,
            {
              disabled: action.disabled,
              onClick: action.onClick,
              size: "small",
              tertiary: action.tertiary ?? true,
              type: action.type,
            },
            { default: () => action.label },
          ),
        ),
    },
  )
}

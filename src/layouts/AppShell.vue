<script setup lang="ts">
import { computed } from "vue"
import {
  NAvatar,
  NBreadcrumb,
  NBreadcrumbItem,
} from "naive-ui"
import { useRoute, useRouter } from "vue-router"

import { logout, useAuthState } from "../auth"

interface BreadcrumbMetaItem {
  label: string
  paramKeys?: string[]
  toName?: string
}

const router = useRouter()
const route = useRoute()
const auth = useAuthState()
const pageTitle = computed(() => String(route.meta.title ?? "TestLive"))
const pageCaption = computed(() => String(route.meta.caption ?? ""))
const breadcrumbs = computed(() => {
  const items = (route.meta.breadcrumbs as BreadcrumbMetaItem[] | undefined) ?? [{ label: pageTitle.value }]

  return items.map((item) => ({
    ...item,
    to:
      item.toName
        ? {
            name: item.toName,
            params: Object.fromEntries((item.paramKeys ?? []).map((key) => [key, String(route.params[key] ?? "")])),
          }
        : null,
  }))
})
const profileName = computed(() => auth.user?.full_name || auth.user?.email || "User")
const profileInitials = computed(() => {
  const source = auth.user?.full_name || auth.user?.email || "TL"
  return source
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
})

function goTo(target: { name: string; params?: Record<string, string> } | null) {
  if (!target) {
    return
  }

  void router.push(target)
}

async function handleLogout() {
  await logout()
  await router.push({ name: "login" })
}
</script>

<template>
  <div class="shell">
    <div class="shell__content">
      <header class="shell__header">
        <div>
          <n-breadcrumb>
            <n-breadcrumb-item v-for="(item, index) in breadcrumbs" :key="`${item.label}-${index}`">
              <button
                v-if="item.to"
                type="button"
                class="shell__brand-link"
                @click="goTo(item.to)"
              >
                {{ item.label }}
              </button>
              <span v-else>{{ item.label }}</span>
            </n-breadcrumb-item>
          </n-breadcrumb>
          <div class="shell__headline">
            <div>
              <h2 class="shell__title">{{ pageTitle }}</h2>
            </div>
            <p class="shell__caption">{{ pageCaption }}</p>
          </div>
        </div>

        <div class="shell__header-actions">
          <div class="shell__profile">
            <n-avatar round color="#22313f">{{ profileInitials }}</n-avatar>
            <div>
              <strong>{{ profileName }}</strong>
              <p>{{ auth.user?.email ?? "" }}</p>
            </div>
            <n-button class="shell__logout-button" size="small" @click="handleLogout">
              Logout
            </n-button>
          </div>
        </div>
      </header>

      <main class="shell__main">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
}

.shell__header-actions {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}

.shell__content {
  display: block;
  padding: 24px;
  min-width: 0;
}

.shell__header {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 24px;
  padding: 22px 24px;
  border: 1px solid rgba(90, 109, 129, 0.14);
  border-radius: 28px;
  background: rgba(255, 250, 244, 0.68);
  backdrop-filter: blur(18px);
}

.shell__header > div:first-child {
  min-width: 0;
  flex: 1;
}

.shell__headline {
  display: grid;
  gap: 8px;
  margin-top: 18px;
}

.shell__brand-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.shell__brand-link:hover {
  color: #b5613b;
}

.shell__title {
  font-size: clamp(2rem, 3vw, 3rem);
  color: #172634;
  white-space: normal;
  overflow-wrap: break-word;
  word-break: normal;
}

.shell__caption {
  max-width: 34rem;
  color: #5c6b7a;
  white-space: normal;
  overflow-wrap: break-word;
  word-break: normal;
}

.shell__profile {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: space-between;
  align-self: flex-start;
  flex-shrink: 0;
  padding: 10px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.6);
}

.shell__profile p,
.shell__profile strong {
  margin: 0;
}

.shell__profile p {
  font-size: 0.9rem;
  color: #677786;
}

.shell__logout-button {
  background: linear-gradient(135deg, #c86f45, #b5613b);
  color: #fff7f0;
  border: 0;
  box-shadow: 0 10px 24px rgba(181, 97, 59, 0.24);
}

.shell__logout-button:hover {
  background: linear-gradient(135deg, #d1784d, #be6941);
  color: #fff7f0;
}

.shell__main {
  display: grid;
  gap: 20px;
}

@media (max-width: 820px) {
  .shell__content {
    padding: 18px;
  }

  .shell__header {
    flex-direction: column;
  }

  .shell__header-actions {
    justify-content: flex-start;
  }

  .shell__profile {
    align-self: stretch;
  }
}
</style>

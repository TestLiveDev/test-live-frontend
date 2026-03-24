<script setup lang="ts">
import {
  NConfigProvider,
  NDialogProvider,
  NGlobalStyle,
  NMessageProvider,
} from "naive-ui"
import { computed } from "vue"
import { RouterView } from "vue-router"
import { useRoute } from "vue-router"

import AppShell from "./layouts/AppShell.vue"
import { themeOverrides } from "./theme"

const route = useRoute()
const useShell = computed(() => !route.meta.noShell)
</script>

<template>
  <n-config-provider :theme-overrides="themeOverrides">
    <n-dialog-provider>
      <n-message-provider>
        <n-global-style />
        <app-shell v-if="useShell">
          <router-view />
        </app-shell>
        <router-view v-else />
      </n-message-provider>
    </n-dialog-provider>
  </n-config-provider>
</template>

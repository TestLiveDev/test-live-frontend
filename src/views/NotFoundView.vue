<script setup lang="ts">
import { NButton, NCard, NResult } from "naive-ui"
import { useRouter } from "vue-router"

const router = useRouter()

function goHome() {
  void router.push({ name: "projects" })
}
</script>

<template>
  <n-card :bordered="false" class="placeholder-card">
    <n-result
      status="404"
      title="Страница не найдена"
      description="Проверьте адрес или вернитесь на Projects."
    >
      <template #footer>
        <n-button type="primary" @click="goHome">
          На Projects
        </n-button>
      </template>
    </n-result>
  </n-card>
</template>

<style scoped>
.placeholder-card {
  border-radius: 28px;
  box-shadow: 0 20px 50px rgba(29, 45, 59, 0.08);
}
</style>

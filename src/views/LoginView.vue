<script setup lang="ts">
import { computed, reactive, ref } from "vue"
import {
  NButton,
  NCard,
  NForm,
  NFormItem,
  NInput,
  NSpace,
  NText,
  type FormInst,
  type FormRules,
  useMessage,
} from "naive-ui"
import { useRouter } from "vue-router"

import { login, register } from "../auth"

interface AuthFormModel {
  email: string
  password: string
  full_name: string
}

const router = useRouter()
const message = useMessage()

const mode = ref<"login" | "register">("login")
const submitting = ref(false)
const errorMessage = ref("")
const formRef = ref<FormInst | null>(null)

const formModel = reactive<AuthFormModel>({
  email: "",
  password: "",
  full_name: "",
})

const rules: FormRules = {
  email: [
    { required: true, message: "Введите email", trigger: ["input", "blur"] },
  ],
  password: [
    { required: true, message: "Введите пароль", trigger: ["input", "blur"] },
  ],
}

const title = computed(() => (mode.value === "login" ? "Sign in" : "Create account"))

async function submit() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }

  submitting.value = true
  errorMessage.value = ""

  try {
    if (mode.value === "login") {
      await login(formModel.email.trim(), formModel.password)
      message.success("Вы вошли в систему")
    } else {
      await register(formModel.email.trim(), formModel.password, formModel.full_name.trim() || null)
      message.success("Аккаунт создан")
    }

    await router.replace({ name: "projects" })
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "Не удалось выполнить вход"
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="login-page">
    <n-card class="login-card" :bordered="false">
      <div class="login-copy">
        <p class="login-eyebrow">TestLive</p>
        <h1>{{ title }}</h1>
        <n-text depth="3">
          Войдите в рабочее пространство проектов или создайте новый аккаунт.
        </n-text>
      </div>

      <n-form ref="formRef" :model="formModel" :rules="rules" label-placement="top">
        <n-form-item label="Email" path="email">
          <n-input v-model:value="formModel.email" placeholder="you@example.com" />
        </n-form-item>

        <n-form-item v-if="mode === 'register'" label="Full name">
          <n-input v-model:value="formModel.full_name" placeholder="Как к вам обращаться" />
        </n-form-item>

        <n-form-item label="Password" path="password">
          <n-input v-model:value="formModel.password" type="password" show-password-on="click" placeholder="Пароль" />
        </n-form-item>
      </n-form>

      <n-text v-if="errorMessage" type="error">{{ errorMessage }}</n-text>

      <n-space vertical>
        <n-button type="primary" block :loading="submitting" @click="submit">
          {{ mode === "login" ? "Sign in" : "Create account" }}
        </n-button>
        <n-button block secondary @click="mode = mode === 'login' ? 'register' : 'login'">
          {{ mode === "login" ? "Create account" : "Back to sign in" }}
        </n-button>
      </n-space>
    </n-card>
  </section>
</template>

<style scoped>
.login-page {
  min-height: calc(100vh - 48px);
  display: grid;
  place-items: center;
}

.login-card {
  width: min(520px, calc(100vw - 32px));
  border-radius: 32px;
  box-shadow: 0 24px 64px rgba(29, 45, 59, 0.12);
}

.login-copy {
  display: grid;
  gap: 8px;
  margin-bottom: 18px;
}

.login-eyebrow {
  margin: 0;
  font-size: 0.76rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #8a765b;
}

h1 {
  margin: 0;
  color: #172634;
}
</style>

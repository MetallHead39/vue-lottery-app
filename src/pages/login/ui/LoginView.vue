<template>
  <div class="card login-card p-4 shadow-sm">
    <div class="card-body">
      <div class="text-center mb-4">
        <div class="login-logo mb-2">🎰</div>
        <h3 class="fw-bold">Авторизація</h3>
        <p class="text-muted small">Введіть ваші облікові дані для входу</p>
      </div>

      <div v-if="authError" class="alert alert-danger py-2 px-3 small mb-3" role="alert">
        {{ authError }}
      </div>

      <form @submit="onSubmit">
        <div class="mb-3">
          <AppInput
            id="username"
            v-model="username"
            v-bind="usernameAttrs"
            label="Ім'я користувача (Username)"
            placeholder="Введіть username"
            autocomplete="username"
            :error-message="errors.username"
            required
          />
        </div>

        <div class="mb-3">
          <AppInput
            id="password"
            v-model="password"
            v-bind="passwordAttrs"
            type="password"
            label="Пароль"
            placeholder="Введіть пароль"
            autocomplete="current-password"
            :error-message="errors.password"
            required
          />
        </div>

        <AppButton
          type="submit"
          :label="isSubmitting ? 'Вхід...' : 'Увійти'"
          :loading="isSubmitting"
          fluid
        />
      </form>

      <div class="demo-credentials mt-4 p-3 rounded border">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="small fw-bold">Тестовий акаунт DummyJSON:</span>
          <AppButton
            label="Підставити"
            variant="link"
            size="small"
            @click="fillDemoCredentials"
          />
        </div>
        <div class="small text-muted font-monospace">
          <div><strong>Username:</strong> emilys</div>
          <div><strong>Password:</strong> emilyspass</div>
        </div>
      </div>

      <div class="text-center mt-3">
        <RouterLink to="/" class="small text-decoration-none text-muted">
          ← На головну
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import { useToast } from 'primevue/usetoast'
import { useSessionStore } from '@/entities/session'
import { AppButton, AppInput } from '@/shared/ui'

const router = useRouter()
const route = useRoute()
const toast = useToast()
const sessionStore = useSessionStore()

const authError = ref<string | null>(null)

const loginSchema = toTypedSchema(
  z.object({
    username: z.string().min(1, 'Username є обовʼязковим полем'),
    password: z.string().min(6, 'Пароль повинен містити щонайменше 6 символів'),
  }),
)

const { defineField, handleSubmit, errors, isSubmitting, setValues } = useForm({
  validationSchema: loginSchema,
  initialValues: {
    username: '',
    password: '',
  },
})

const [username, usernameAttrs] = defineField('username')
const [password, passwordAttrs] = defineField('password')

function fillDemoCredentials() {
  setValues({
    username: 'emilys',
    password: 'emilyspass',
  })
  authError.value = null
}

const onSubmit = handleSubmit(async (values) => {
  authError.value = null
  try {
    await sessionStore.login({
      username: values.username,
      password: values.password,
    })

    toast.add({
      severity: 'success',
      summary: 'Успішний вхід',
      detail: `Ласкаво просимо, ${values.username}!`,
      life: 3000,
    })

    const redirect = (route.query.redirect as string) || '/users'
    router.push(redirect)
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Невірні дані користувача або помилка сервера'
    authError.value = message
    toast.add({
      severity: 'error',
      summary: 'Помилка авторизації',
      detail: message,
      life: 4000,
    })
  }
})
</script>

<style scoped lang="scss">
.login-card {
  border-radius: 8px;
}

.login-logo {
  font-size: 2.5rem;
  line-height: 1;
}
</style>

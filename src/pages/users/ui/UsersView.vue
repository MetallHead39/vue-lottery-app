<template>
  <div class="users-view">
    <!-- Lottery Winners Block at the top -->
    <div class="mb-4">
      <div class="card p-3 shadow-sm">
        <div class="card-body">
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-3">
            <div
              class="d-flex align-items-center gap-2 flex-grow-1 flex-wrap p-2 border rounded"
              style="min-height: 44px;"
            >
              <span v-if="winners.length === 0" class="text-muted small">
                Переможців ще не обрано (макс. 3)
              </span>
              <div
                v-for="winner in winners"
                :key="winner.id"
                class="badge bg-success-subtle text-success border border-success-subtle d-inline-flex align-items-center gap-2 px-3 py-2 fs-6 rounded-pill"
              >
                <span>🏆 {{ winner.firstName }} {{ winner.lastName }} (#{{ winner.id }})</span>
                <button
                  type="button"
                  class="btn-close btn-close-sm"
                  style="font-size: 0.65rem;"
                  aria-label="Remove"
                  @click="removeWinner(winner.id)"
                ></button>
              </div>
            </div>

            <div class="d-flex gap-2">
              <AppButton
                label="🎲 New winner"
                :disabled="isNewWinnerDisabled"
                @click="pickNewWinner"
              />
              <AppButton
                v-if="winners.length > 0"
                label="Скинути"
                severity="secondary"
                variant="outlined"
                @click="resetWinners"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Users Management Section -->
    <div class="card p-4 shadow-sm">
      <div class="card-body">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
          <div>
            <h3 class="fw-bold mb-1">Користувачі</h3>
            <p class="text-muted small mb-0">
              Всього знайдено: {{ total }} користувачів
            </p>
          </div>
          <div>
            <AppButton
              label="Додати користувача"
              icon="pi pi-plus"
              severity="success"
              @click="isCreateModalOpen = true"
            />
          </div>
        </div>

        <!-- Search Bar with debounced sync to route -->
        <div class="row mb-4">
          <div class="col-md-6 col-lg-5 d-flex gap-2 align-items-end">
            <div class="flex-grow-1">
              <AppInput
                v-model="searchInput"
                type="search"
                placeholder="Пошук користувачів (ім'я, email, username)..."
                @keyup.enter="handleSearchSubmit"
              />
            </div>
            <AppButton
              v-if="searchInput"
              icon="pi pi-times"
              severity="secondary"
              variant="outlined"
              title="Очистити пошук"
              @click="clearSearch"
            />
          </div>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="alert alert-danger" role="alert">
          {{ error }}
        </div>

        <!-- Users Table Wrapper -->
        <AppTable
          :items="users"
          :columns="tableColumns"
          :loading="isLoading"
          empty-message="Користувачів не знайдено. Спробуйте змінити пошуковий запит."
          paginator
          :total-records="total"
          :rows="pageSize"
          :first="(currentPage - 1) * pageSize"
          show-actions
          @page="onTablePageChange"
        >
          <template #cell-user="{ data }">
            <div class="d-flex align-items-center gap-2">
              <img
                :src="data.image || 'https://dummyjson.com/icon/user/32'"
                :alt="data.username"
                class="rounded-circle border"
                style="width: 34px; height: 34px; object-fit: cover;"
              />
              <div>
                <div class="fw-bold">{{ data.firstName }} {{ data.lastName }}</div>
                <div class="text-muted small">@{{ data.username }}</div>
              </div>
            </div>
          </template>

          <template #cell-phone="{ data }">
            {{ data.phone || '—' }}
          </template>

          <template #cell-gender="{ data }">
            <span
              class="badge"
              :class="data.gender === 'female' ? 'bg-info' : 'bg-primary'"
            >
              {{ data.gender }}
            </span>
          </template>

          <template #actions="{ data }">
            <div class="d-inline-flex gap-1 justify-content-end">
              <AppButton
                label="Перегляд"
                size="small"
                variant="outlined"
                title="Переглянути профіль"
                @click="router.push(`/users/${data.id}`)"
              />
              <AppButton
                label="Редагувати"
                size="small"
                severity="secondary"
                variant="outlined"
                title="Редагувати"
                @click="router.push(`/users/${data.id}/edit`)"
              />
              <AppButton
                label="Видалити"
                size="small"
                severity="danger"
                variant="outlined"
                title="Видалити"
                @click="confirmDeleteUser(data)"
              />
            </div>
          </template>
        </AppTable>
      </div>
    </div>

    <!-- Create User Modal -->
    <AppModal
      v-model:visible="isCreateModalOpen"
      header="Створення нового користувача"
    >
      <form id="createUserForm" @submit="onCreateSubmit">
        <div v-if="createError" class="alert alert-danger py-2 px-3 small mb-3">
          {{ createError }}
        </div>

        <div class="row g-2">
          <div class="col-md-6">
            <AppInput
              id="createFirstName"
              v-model="createFirstName"
              v-bind="createFirstNameAttrs"
              label="Ім'я"
              size="small"
              :error-message="createErrors.firstName"
              required
            />
          </div>

          <div class="col-md-6">
            <AppInput
              id="createLastName"
              v-model="createLastName"
              v-bind="createLastNameAttrs"
              label="Прізвище"
              size="small"
              :error-message="createErrors.lastName"
              required
            />
          </div>

          <div class="col-md-6">
            <AppInput
              id="createEmail"
              v-model="createEmail"
              v-bind="createEmailAttrs"
              type="email"
              label="Email"
              size="small"
              :error-message="createErrors.email"
              required
            />
          </div>

          <div class="col-md-6">
            <AppInput
              id="createUsername"
              v-model="createUsername"
              v-bind="createUsernameAttrs"
              label="Username"
              size="small"
              :error-message="createErrors.username"
              required
            />
          </div>

          <div class="col-md-6">
            <AppInput
              id="createPassword"
              v-model="createPassword"
              v-bind="createPasswordAttrs"
              type="password"
              label="Пароль"
              size="small"
              :error-message="createErrors.password"
              required
            />
          </div>

          <div class="col-md-3">
            <AppInput
              id="createAge"
              v-model="createAge"
              v-bind="createAgeAttrs"
              type="number"
              label="Вік"
              size="small"
              :min="1"
              :max="120"
              :error-message="createErrors.age"
              required
            />
          </div>

          <div class="col-md-3">
            <label for="createGender" class="form-label fw-bold small">Стать *</label>
            <select
              id="createGender"
              v-model="createGender"
              v-bind="createGenderAttrs"
              class="form-select form-select-sm"
              :class="{ 'is-invalid': createErrors.gender }"
            >
              <option value="male">Чоловіча</option>
              <option value="female">Жіноча</option>
              <option value="other">Інша</option>
            </select>
            <div v-if="createErrors.gender" class="invalid-feedback">
              {{ createErrors.gender }}
            </div>
          </div>

          <div class="col-12">
            <AppInput
              id="createPhone"
              v-model="createPhone"
              v-bind="createPhoneAttrs"
              type="tel"
              label="Телефон"
              size="small"
              :error-message="createErrors.phone"
              required
            />
          </div>
        </div>
      </form>

      <template #footer>
        <AppButton
          label="Скасувати"
          severity="secondary"
          variant="outlined"
          size="small"
          @click="isCreateModalOpen = false"
        />
        <AppButton
          type="submit"
          form="createUserForm"
          :label="isCreateSubmitting ? 'Створення...' : 'Створити'"
          size="small"
          :loading="isCreateSubmitting"
        />
      </template>
    </AppModal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import * as z from 'zod'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { useUsersStore, type User, type CreateUserDto } from '@/entities/user'
import {
  AppButton,
  AppInput,
  AppModal,
  AppTable,
  type AppTableColumn,
} from '@/shared/ui'

const route = useRoute()
const router = useRouter()
const confirm = useConfirm()
const toast = useToast()
const usersStore = useUsersStore()
const { users, total, isLoading, error } = storeToRefs(usersStore)

const tableColumns: AppTableColumn[] = [
  { field: 'id', header: 'ID', style: 'width: 60px;' },
  { field: 'user', header: 'Користувач' },
  { field: 'email', header: 'Email' },
  { field: 'phone', header: 'Телефон' },
  { field: 'age', header: 'Вік' },
  { field: 'gender', header: 'Стать' },
]

// Query params & pagination
const pageSize = 10
const searchInput = ref<string>('')

const currentPage = computed(() => {
  const page = Number(route.query.page)
  return isNaN(page) || page < 1 ? 1 : page
})

const currentQ = computed(() => {
  return typeof route.query.q === 'string' ? route.query.q : ''
})

// --- Winners feature ---
const STORAGE_KEY_WINNERS = 'vue-lottery-dummyjson-winners'
const winners = ref<User[]>(
  (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_WINNERS)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })(),
)

watch(
  winners,
  (newWinners) => {
    try {
      localStorage.setItem(STORAGE_KEY_WINNERS, JSON.stringify(newWinners))
    } catch {
      // ignore
    }
  },
  { deep: true },
)

const isNewWinnerDisabled = computed(() => {
  const winnerIds = new Set(winners.value.map((w) => w.id))
  const available = users.value.filter((u) => !winnerIds.has(u.id))
  return winners.value.length >= 3 || available.length === 0
})

function pickNewWinner() {
  const winnerIds = new Set(winners.value.map((w) => w.id))
  const available = users.value.filter((u) => !winnerIds.has(u.id))
  if (available.length === 0 || winners.value.length >= 3) return

  const randomIndex = Math.floor(Math.random() * available.length)
  const selected = available[randomIndex]
  if (selected) {
    winners.value.push(selected)
  }
}

function removeWinner(id: number) {
  winners.value = winners.value.filter((w) => w.id !== id)
}

function resetWinners() {
  winners.value = []
}

// --- Sync Route & Data ---
async function syncFromRoute() {
  searchInput.value = currentQ.value
  await usersStore.fetchUsers({
    page: currentPage.value,
    limit: pageSize,
    q: currentQ.value,
  })
}

function updateRouteQuery(newPage: number, newQ?: string) {
  const query: Record<string, string> = {}
  if (newPage > 1) {
    query.page = String(newPage)
  }
  const qVal = newQ !== undefined ? newQ.trim() : currentQ.value.trim()
  if (qVal) {
    query.q = qVal
  }
  router.push({ path: '/users', query })
}

function onTablePageChange(event: { page: number }) {
  if (event.page !== currentPage.value) {
    updateRouteQuery(event.page)
  }
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null

function handleSearchSubmit() {
  updateRouteQuery(1, searchInput.value)
}

function clearSearch() {
  searchInput.value = ''
  updateRouteQuery(1, '')
}

watch(searchInput, (val) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    if (val !== currentQ.value) {
      updateRouteQuery(1, val)
    }
  }, 400)
})

watch(
  () => [route.query.page, route.query.q],
  () => {
    syncFromRoute()
  },
)

onMounted(() => {
  syncFromRoute()
})

// --- Create User Modal & Validation ---
const isCreateModalOpen = ref(false)
const createError = ref<string | null>(null)

const createUserSchema = toTypedSchema(
  z.object({
    firstName: z.string().min(1, "Ім'я обов'язкове"),
    lastName: z.string().min(1, "Прізвище обов'язкове"),
    email: z.string().email('Некоректний email'),
    username: z.string().min(3, 'Username щонайменше 3 символи'),
    password: z.string().min(6, 'Пароль щонайменше 6 символів'),
    age: z
      .number({ invalid_type_error: 'Вік має бути числом' })
      .min(1, 'Вік повинен бути більше 0')
      .max(120, 'Некоректний вік'),
    gender: z.enum(['male', 'female', 'other']),
    phone: z.string().min(5, 'Вкажіть телефон'),
  }),
)

const {
  defineField: defineCreateField,
  handleSubmit: handleCreateSubmit,
  errors: createErrors,
  isSubmitting: isCreateSubmitting,
  resetForm: resetCreateForm,
} = useForm({
  validationSchema: createUserSchema,
  initialValues: {
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    password: '',
    age: 25,
    gender: 'male' as const,
    phone: '',
  },
})

const [createFirstName, createFirstNameAttrs] = defineCreateField('firstName')
const [createLastName, createLastNameAttrs] = defineCreateField('lastName')
const [createEmail, createEmailAttrs] = defineCreateField('email')
const [createUsername, createUsernameAttrs] = defineCreateField('username')
const [createPassword, createPasswordAttrs] = defineCreateField('password')
const [createAge, createAgeAttrs] = defineCreateField('age')
const [createGender, createGenderAttrs] = defineCreateField('gender')
const [createPhone, createPhoneAttrs] = defineCreateField('phone')

const onCreateSubmit = handleCreateSubmit(async (values) => {
  createError.value = null
  try {
    const payload: CreateUserDto = {
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      username: values.username,
      password: values.password,
      age: values.age,
      gender: values.gender,
      phone: values.phone,
    }
    const created = await usersStore.createUser(payload)
    toast.add({
      severity: 'success',
      summary: 'Користувача створено',
      detail: `${created.firstName} ${created.lastName} додано до списку`,
      life: 3000,
    })
    isCreateModalOpen.value = false
    resetCreateForm()
  } catch (err: unknown) {
    createError.value = err instanceof Error ? err.message : 'Помилка створення'
  }
})

// --- Delete User Confirmation (AppConfirmDialog) ---
function confirmDeleteUser(user: User) {
  confirm.require({
    message: `Ви впевнені, що бажаєте видалити користувача ${user.firstName} ${user.lastName} (#${user.id})?`,
    header: 'Підтвердження видалення',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: {
      label: 'Скасувати',
      severity: 'secondary',
      outlined: true,
    },
    acceptProps: {
      label: 'Видалити',
      severity: 'danger',
    },
    accept: async () => {
      try {
        await usersStore.deleteUser(user.id)
        removeWinner(user.id)
        toast.add({
          severity: 'success',
          summary: 'Користувача видалено',
          detail: `${user.firstName} ${user.lastName} успішно видалений`,
          life: 3000,
        })
      } catch (err: unknown) {
        toast.add({
          severity: 'error',
          summary: 'Помилка видалення',
          detail: err instanceof Error ? err.message : 'Не вдалося видалити користувача',
          life: 4000,
        })
      }
    },
  })
}
</script>

<style scoped lang="scss">
.users-view {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

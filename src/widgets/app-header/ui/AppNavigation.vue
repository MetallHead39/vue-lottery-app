<template>
  <nav class="d-flex align-items-center gap-2">
    <RouterLink to="/" class="nav-link px-3 py-2" active-class="router-link-active" exact>
      Home
    </RouterLink>
    <RouterLink to="/about" class="nav-link px-3 py-2" active-class="router-link-active">
      About author
    </RouterLink>
    <RouterLink
      v-if="isAuthenticated"
      to="/users"
      class="nav-link px-3 py-2"
      active-class="router-link-active"
    >
      Users
    </RouterLink>

    <div class="nav-auth-actions ms-2 ps-3 border-start d-flex align-items-center gap-2">
      <AppButton
        :icon="isDark ? 'pi pi-sun' : 'pi pi-moon'"
        severity="secondary"
        variant="outlined"
        size="small"
        :title="isDark ? 'Світла тема' : 'Темна тема'"
        @click="toggleTheme"
      />

      <template v-if="isAuthenticated">
        <span class="text-muted small mx-1 d-none d-md-inline fw-semibold">
          @{{ user?.username || 'user' }}
        </span>
        <AppButton
          label="Logout"
          severity="danger"
          variant="outlined"
          size="small"
          @click="handleLogout"
        />
      </template>
      <template v-else>
        <AppButton
          label="Login"
          size="small"
          @click="router.push('/login')"
        />
      </template>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useSessionStore } from '@/entities/session'
import { useThemeStore } from '@/features/theme-switcher'
import { AppButton } from '@/shared/ui'

const router = useRouter()
const sessionStore = useSessionStore()
const themeStore = useThemeStore()

const { isAuthenticated, user } = storeToRefs(sessionStore)
const { isDark } = storeToRefs(themeStore)
const { toggleTheme } = themeStore

function handleLogout() {
  sessionStore.logout()
  router.push('/login')
}
</script>

<style scoped lang="scss">
.nav-link {
  color: var(--text-dark, #1f2937);
  text-decoration: none;
  font-weight: 500;
  border-radius: 4px;
  position: relative;
  transition: all 0.2s ease;

  &:hover {
    color: var(--primary-accent, #00a8e8);
    background-color: rgba(0, 168, 232, 0.08);
  }

  &.router-link-active {
    color: var(--primary-accent, #00a8e8);
    font-weight: 600;

    &::after {
      content: '';
      position: absolute;
      bottom: -4px;
      left: 12px;
      right: 12px;
      height: 2px;
      background-color: var(--primary-accent, #00a8e8);
      border-radius: 2px;
    }
  }
}
</style>

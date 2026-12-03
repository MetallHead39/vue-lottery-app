import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export type ThemeMode = 'light' | 'dark'

export const useThemeStore = defineStore(
  'theme',
  () => {
    const mode = ref<ThemeMode>('light')

    const isDark = computed(() => mode.value === 'dark')

    function applyTheme(targetMode: ThemeMode = mode.value): void {
      if (typeof document === 'undefined') return
      document.documentElement.classList.toggle('app-dark', targetMode === 'dark')
      document.documentElement.setAttribute('data-bs-theme', targetMode)
    }

    function setTheme(newMode: ThemeMode): void {
      mode.value = newMode
      applyTheme(newMode)
    }

    function toggleTheme(): void {
      setTheme(mode.value === 'dark' ? 'light' : 'dark')
    }

    return {
      mode,
      isDark,
      applyTheme,
      setTheme,
      toggleTheme,
    }
  },
  {
    persist: {
      key: 'vue-lottery-theme',
      pick: ['mode'],
    },
  },
)

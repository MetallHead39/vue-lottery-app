<template>
  <Toast position="top-right" />
  <AppConfirmDialog />
  <component :is="layoutComponent">
    <RouterView />
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, RouterView } from 'vue-router'
import Toast from 'primevue/toast'
import { AppConfirmDialog } from '@/shared/ui'
import DefaultLayout from './providers/router/layouts/DefaultLayout.vue'
import AuthLayout from './providers/router/layouts/AuthLayout.vue'

const route = useRoute()

const layoutComponent = computed(() => {
  if (route.meta.layout === 'auth') {
    return AuthLayout
  }
  return DefaultLayout
})
</script>

<script setup lang="ts">
import ConfirmDialog from 'primevue/confirmdialog'

withDefaults(
  defineProps<{
    group?: string
  }>(),
  {
    group: undefined,
  },
)
</script>

<template>
  <ConfirmDialog :group="group" />
</template>

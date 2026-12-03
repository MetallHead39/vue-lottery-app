<script setup lang="ts">
import Dialog from 'primevue/dialog'

const visible = defineModel<boolean>('visible', { default: false })

withDefaults(
  defineProps<{
    header?: string
    modal?: boolean
    width?: string
    closable?: boolean
  }>(),
  {
    header: '',
    modal: true,
    width: '32rem',
    closable: true,
  },
)
</script>

<template>
  <Dialog
    v-model:visible="visible"
    :header="header"
    :modal="modal"
    :closable="closable"
    :style="{ width, maxWidth: '95vw' }"
    dismissable-mask
  >
    <slot />
    <template v-if="$slots.footer" #footer>
      <slot name="footer" />
    </template>
  </Dialog>
</template>

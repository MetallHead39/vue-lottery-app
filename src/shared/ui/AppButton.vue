<script setup lang="ts">
import { computed } from 'vue'
import Button from 'primevue/button'

export type AppButtonSeverity =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'info'
  | 'warn'
  | 'danger'
  | 'contrast'

const props = withDefaults(
  defineProps<{
    label?: string
    type?: 'button' | 'submit' | 'reset'
    severity?: AppButtonSeverity
    variant?: 'outlined' | 'text' | 'link'
    size?: 'small' | 'large'
    icon?: string
    loading?: boolean
    disabled?: boolean
    fluid?: boolean
    title?: string
  }>(),
  {
    label: '',
    type: 'button',
    severity: 'primary',
    variant: undefined,
    size: undefined,
    icon: '',
    loading: false,
    disabled: false,
    fluid: false,
    title: undefined,
  },
)

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const primeSeverity = computed(() => {
  return props.severity === 'primary' ? undefined : props.severity
})
</script>

<template>
  <Button
    :type="type"
    :severity="primeSeverity"
    :variant="variant"
    :size="size"
    :disabled="disabled || loading"
    :fluid="fluid"
    :title="title"
    @click="emit('click', $event)"
  >
    <i v-if="loading" class="pi pi-spin pi-spinner" aria-hidden="true" />
    <i v-else-if="icon" :class="icon" aria-hidden="true" />
    <span v-if="$slots.default || label">
      <slot>{{ label }}</slot>
    </span>
  </Button>
</template>

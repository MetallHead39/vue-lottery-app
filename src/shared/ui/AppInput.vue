<script setup lang="ts">
import { computed, useId } from 'vue'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import InputNumber from 'primevue/inputnumber'
import Message from 'primevue/message'

const props = withDefaults(
  defineProps<{
    id?: string
    label?: string
    type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'search'
    placeholder?: string
    errorMessage?: string
    disabled?: boolean
    required?: boolean
    autocomplete?: string
    size?: 'small' | 'large'
    min?: number
    max?: number
  }>(),
  {
    id: undefined,
    label: '',
    type: 'text',
    placeholder: '',
    errorMessage: '',
    disabled: false,
    required: false,
    autocomplete: undefined,
    size: undefined,
    min: undefined,
    max: undefined,
  },
)

const model = defineModel<string | number | null>({ default: '' })

const emit = defineEmits<{
  (e: 'blur'): void
  (e: 'keyup.enter'): void
}>()

const generatedId = useId()
const inputId = computed(() => props.id ?? `app-input-${generatedId}`)

const stringModel = computed({
  get: () => (model.value == null ? '' : String(model.value)),
  set: (val: string) => {
    model.value = val
  },
})

const numberModel = computed({
  get: () => (typeof model.value === 'number' ? model.value : null),
  set: (val: number | null) => {
    model.value = val
  },
})

const isInvalid = computed(() => Boolean(props.errorMessage))
</script>

<template>
  <div class="app-input-field">
    <label v-if="label" :for="inputId" class="app-input-label">
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
    </label>

    <Password
      v-if="type === 'password'"
      :input-id="inputId"
      v-model="stringModel"
      :placeholder="placeholder"
      :disabled="disabled"
      :invalid="isInvalid"
      :feedback="false"
      :size="size"
      :input-props="{ autocomplete }"
      toggle-mask
      fluid
      @blur="emit('blur')"
    />

    <InputNumber
      v-else-if="type === 'number'"
      :input-id="inputId"
      v-model="numberModel"
      :placeholder="placeholder"
      :disabled="disabled"
      :invalid="isInvalid"
      :size="size"
      :min="min"
      :max="max"
      :use-grouping="false"
      fluid
      @blur="emit('blur')"
    />

    <InputText
      v-else
      :id="inputId"
      v-model="stringModel"
      :type="type"
      :placeholder="placeholder"
      :disabled="disabled"
      :invalid="isInvalid"
      :autocomplete="autocomplete"
      :size="size"
      fluid
      @blur="emit('blur')"
      @keyup.enter="emit('keyup.enter')"
    />

    <Message
      v-if="errorMessage"
      :id="`${inputId}-error`"
      severity="error"
      size="small"
      variant="simple"
      class="mt-1"
    >
      {{ errorMessage }}
    </Message>
  </div>
</template>

<style scoped lang="scss">
.app-input-field {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.app-input-label {
  font-weight: 600;
  font-size: 0.875rem;
  margin-bottom: 0.375rem;
}
</style>

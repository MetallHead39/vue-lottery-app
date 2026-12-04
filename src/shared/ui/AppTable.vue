<script setup lang="ts" generic="T extends Record<string, any>">
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Paginator, { type PageState } from 'primevue/paginator'

export interface AppTableColumn {
  field: string
  header: string
  sortable?: boolean
  style?: string
}

withDefaults(
  defineProps<{
    items: T[]
    columns: AppTableColumn[]
    loading?: boolean
    dataKey?: string
    emptyMessage?: string
    paginator?: boolean
    totalRecords?: number
    rows?: number
    first?: number
    showActions?: boolean
    actionsHeader?: string
    actionsStyle?: string
  }>(),
  {
    loading: false,
    dataKey: 'id',
    emptyMessage: 'Дані відсутні',
    paginator: false,
    totalRecords: 0,
    rows: 10,
    first: 0,
    showActions: false,
    actionsHeader: 'Дії',
    actionsStyle: 'width: 220px; text-align: right;',
  },
)

const emit = defineEmits<{
  (e: 'page', event: { page: number; rows: number; first: number }): void
}>()

function onPageChange(event: PageState) {
  emit('page', {
    page: event.page + 1,
    rows: event.rows,
    first: event.first,
  })
}
</script>

<template>
  <div class="app-table-wrapper">
    <DataTable
      :value="items"
      :loading="loading"
      :data-key="dataKey"
      striped-rows
      responsive-layout="scroll"
    >
      <template #empty>
        <slot name="empty">
          <div class="text-center py-4 text-muted">{{ emptyMessage }}</div>
        </slot>
      </template>

      <Column
        v-for="col in columns"
        :key="col.field"
        :field="col.field"
        :header="col.header"
        :sortable="col.sortable"
        :style="col.style"
      >
        <template #body="slotProps">
          <slot :name="`cell-${col.field}`" :data="slotProps.data as T" :index="slotProps.index">
            {{ (slotProps.data as T)[col.field] }}
          </slot>
        </template>
      </Column>

      <Column
        v-if="showActions || $slots.actions"
        :header="actionsHeader"
        :style="actionsStyle"
      >
        <template #body="slotProps">
          <slot name="actions" :data="slotProps.data as T" :index="slotProps.index" />
        </template>
      </Column>
    </DataTable>

    <Paginator
      v-if="paginator && totalRecords > rows"
      :first="first"
      :rows="rows"
      :total-records="totalRecords"
      class="mt-3"
      @page="onPageChange"
    />
  </div>
</template>

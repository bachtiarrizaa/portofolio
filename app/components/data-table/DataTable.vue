<script setup lang="ts" generic="TData extends RowData">
import type { ColumnDef, RowData } from '@tanstack/vue-table'
import { FlexRender, useTable } from '@tanstack/vue-table'
import { cn } from 'cn'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { type DataTableFeatures, features } from '~/lib/data-table'
import DataTablePagination from './DataTablePagination.vue'

const props = withDefaults(
  defineProps<{
    columns: ColumnDef<DataTableFeatures, TData>[]
    data: TData[]
    total: number
    pageSize: number
    loading?: boolean
    error?: boolean
    search?: string
  }>(),
  {
    loading: false,
    error: false,
    search: '',
  },
)

const page = defineModel<number>('page', { default: 1 })

const table = useTable({
  features,
  get data() {
    return props.data
  },
  get columns() {
    return props.columns
  },
  manualPagination: true,
  manualFiltering: true,
  get rowCount() {
    return props.total
  },
})

const columnCount = computed(() => props.columns.length + 1)
const firstRow = computed(() => (page.value - 1) * props.pageSize)
const lastRow = computed(() => firstRow.value + props.data.length)
</script>

<template>
  <div class="space-y-4">
    <div class="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader class="bg-primary [&_tr]:border-0">
          <TableRow
            v-for="headerGroup in table.getHeaderGroups()"
            :key="headerGroup.id"
            class="hover:bg-primary"
          >
            <TableHead class="text-primary-foreground w-14 text-center font-semibold">No</TableHead>
            <TableHead
              v-for="header in headerGroup.headers"
              :key="header.id"
              class="text-primary-foreground font-semibold"
            >
              <FlexRender v-if="!header.isPlaceholder" :header="header" />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody
          :class="
            cn(
              'text-gray-700 transition-opacity duration-200',
              loading && data.length && 'pointer-events-none opacity-50',
            )
          "
        >
          <template v-if="loading && !data.length">
            <TableRow v-for="index in 3" :key="index">
              <TableCell v-for="column in columnCount" :key="column">
                <Skeleton class="h-4 w-full max-w-32" />
              </TableCell>
            </TableRow>
          </template>
          <template v-else-if="table.getRowModel().rows?.length">
            <TableRow
              v-for="(row, index) in table.getRowModel().rows"
              :key="row.id"
              :data-state="row.getIsSelected() && 'selected'"
            >
              <TableCell class="text-muted-foreground text-center">{{
                firstRow + index + 1
              }}</TableCell>
              <TableCell v-for="cell in row.getVisibleCells()" :key="cell.id">
                <FlexRender :cell="cell" />
              </TableCell>
            </TableRow>
          </template>
          <template v-else>
            <TableRow class="hover:bg-transparent">
              <TableCell :colspan="columnCount" class="h-24 text-center">
                <slot v-if="error || !search" name="empty">No results.</slot>
                <span v-else class="text-muted-foreground">No results for "{{ search }}".</span>
              </TableCell>
            </TableRow>
          </template>
        </TableBody>
      </Table>
    </div>

    <div v-if="total" class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-muted-foreground text-sm">
        Showing
        <span class="text-foreground font-medium">{{ firstRow + 1 }}–{{ lastRow }}</span>
        of
        <span class="text-foreground font-medium">{{ total }}</span>
        results
      </p>
      <DataTablePagination v-model:page="page" :total="total" :page-size="pageSize" />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'

defineProps<{
  total: number
  pageSize: number
}>()

const page = defineModel<number>('page', { required: true })
</script>

<template>
  <Pagination
    v-model:page="page"
    :total="total"
    :items-per-page="pageSize"
    :sibling-count="1"
    show-edges
    class="mx-0 w-auto"
  >
    <PaginationContent v-slot="{ items }" class="gap-1">
      <PaginationPrevious class="border" />
      <template v-for="(item, index) in items" :key="index">
        <PaginationItem
          v-if="item.type === 'page'"
          :value="item.value"
          :is-active="item.value === page"
          class="border data-[selected]:border-primary data-[selected]:bg-primary data-[selected]:text-primary-foreground data-[selected]:hover:bg-primary/90 data-[selected]:focus-visible:ring-3"
        >
          {{ item.value }}
        </PaginationItem>
        <PaginationEllipsis v-else :index="index" />
      </template>
      <PaginationNext class="border" />
    </PaginationContent>
  </Pagination>
</template>

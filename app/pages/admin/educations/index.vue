<script setup lang="ts">
import { GraduationCap } from '@lucide/vue'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { createEducationColumns, useEducations } from '~/features/educations'

definePageMeta({ layout: 'admin' })

useHead({ title: 'Educations · Admin' })

const {
  educations,
  total,
  page,
  perPage,
  search,
  debouncedSearch,
  isLoading,
  hasError,
  fetchEducations,
} = useEducations()

const columns = createEducationColumns()

onMounted(fetchEducations)
</script>

<template>
  <div class="space-y-4">
    <AdminPageHeader
      title="Educations"
      description="Manage the education history shown on your portfolio."
    />

    <div class="flex flex-wrap items-center justify-between gap-3">
      <DataTablePageSize v-model="perPage" />
      <DataTableSearch
        v-model="search"
        placeholder="Search educations"
        class="w-full sm:max-w-xs"
      />
    </div>

    <DataTable
      v-model:page="page"
      :columns="columns"
      :data="educations"
      :total="total"
      :page-size="perPage"
      :search="debouncedSearch"
      :loading="isLoading"
    >
      <template #empty>
        <Empty class="border-0 p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <GraduationCap />
            </EmptyMedia>
            <EmptyTitle>{{
              hasError ? 'Could not load educations' : 'No educations yet'
            }}</EmptyTitle>
            <EmptyDescription>
              {{
                hasError
                  ? 'Something went wrong while loading your education history.'
                  : 'Your education history will appear here.'
              }}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </template>
    </DataTable>
  </div>
</template>

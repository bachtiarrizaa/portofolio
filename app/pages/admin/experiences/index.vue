<script setup lang="ts">
import { Briefcase, Plus } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { experienceColumns, useExperiences } from '~/features/experiences'

definePageMeta({ layout: 'admin' })

useHead({ title: 'Experiences · Admin' })

const {
  experiences,
  total,
  page,
  perPage,
  search,
  debouncedSearch,
  isLoading,
  hasError,
  fetchExperiences,
} = useExperiences()

onMounted(fetchExperiences)
</script>

<template>
  <div class="space-y-4">
    <AdminPageHeader
      title="Experiences"
      description="Manage the work history shown on your portfolio."
    >
      <Button> Add experience </Button>
    </AdminPageHeader>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <DataTablePageSize v-model="perPage" />
      <DataTableSearch
        v-model="search"
        placeholder="Search experiences"
        class="w-full sm:max-w-xs"
      />
    </div>

    <DataTable
      v-model:page="page"
      :columns="experienceColumns"
      :data="experiences"
      :total="total"
      :page-size="perPage"
      :search="debouncedSearch"
      :loading="isLoading"
    >
      <template #empty>
        <Empty class="border-0 p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Briefcase />
            </EmptyMedia>
            <EmptyTitle>{{
              hasError ? 'Could not load experiences' : 'No experiences yet'
            }}</EmptyTitle>
            <EmptyDescription>
              {{
                hasError
                  ? 'Something went wrong while loading your work history.'
                  : 'Add your first work experience to show it on your portfolio.'
              }}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </template>
    </DataTable>
  </div>
</template>

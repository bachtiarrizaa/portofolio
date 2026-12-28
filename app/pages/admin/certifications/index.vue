<script setup lang="ts">
import { Award } from '@lucide/vue'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { createCertificationColumns, useCertifications } from '~/features/certifications'

definePageMeta({ layout: 'admin' })

useHead({ title: 'Certifications · Admin' })

const {
  certifications,
  total,
  page,
  perPage,
  search,
  debouncedSearch,
  isLoading,
  hasError,
  fetchCertifications,
} = useCertifications()

const columns = createCertificationColumns()

onMounted(fetchCertifications)
</script>

<template>
  <div class="space-y-4">
    <AdminPageHeader
      title="Certifications"
      description="Manage the certifications shown on your portfolio."
    />

    <div class="flex flex-wrap items-center justify-between gap-3">
      <DataTablePageSize v-model="perPage" />
      <DataTableSearch
        v-model="search"
        placeholder="Search certifications"
        class="w-full sm:max-w-xs"
      />
    </div>

    <DataTable
      v-model:page="page"
      :columns="columns"
      :data="certifications"
      :total="total"
      :page-size="perPage"
      :search="debouncedSearch"
      :loading="isLoading"
    >
      <template #empty>
        <Empty class="border-0 p-6">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Award />
            </EmptyMedia>
            <EmptyTitle>{{
              hasError ? 'Could not load certifications' : 'No certifications yet'
            }}</EmptyTitle>
            <EmptyDescription>
              {{
                hasError
                  ? 'Something went wrong while loading your certifications.'
                  : 'Your certifications will appear here.'
              }}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </template>
    </DataTable>
  </div>
</template>

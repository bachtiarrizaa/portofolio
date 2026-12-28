<script setup lang="ts">
import { GraduationCap } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import type { EducationResponse } from '#shared/types/education'
import {
  createEducationColumns,
  EducationDeleteDialog,
  EducationFormDialog,
  useEducations,
} from '~/features/educations'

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

const isFormOpen = ref(false)
const editingEducation = ref<EducationResponse | null>(null)

const isDeleteOpen = ref(false)
const deletingEducation = ref<EducationResponse | null>(null)

const columns = createEducationColumns({
  onEdit: openEditForm,
  onDelete: openDeleteDialog,
})

function openCreateForm() {
  editingEducation.value = null
  isFormOpen.value = true
}

function openEditForm(education: EducationResponse) {
  editingEducation.value = education
  isFormOpen.value = true
}

function openDeleteDialog(education: EducationResponse) {
  deletingEducation.value = education
  isDeleteOpen.value = true
}

function onDeleted() {
  if (educations.value.length === 1 && page.value > 1) page.value -= 1
  else fetchEducations()
}

onMounted(fetchEducations)
</script>

<template>
  <div class="space-y-4">
    <AdminPageHeader
      title="Educations"
      description="Manage the education history shown on your portfolio."
    >
      <Button @click="openCreateForm"> Add education </Button>
    </AdminPageHeader>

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
                  : 'Add your first education to show it on your portfolio.'
              }}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </template>
    </DataTable>

    <EducationFormDialog
      v-model:open="isFormOpen"
      :education="editingEducation"
      @saved="fetchEducations"
    />

    <EducationDeleteDialog
      v-model:open="isDeleteOpen"
      :education="deletingEducation"
      @deleted="onDeleted"
    />
  </div>
</template>

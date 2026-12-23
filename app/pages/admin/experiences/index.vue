<script setup lang="ts">
import { Briefcase, Plus } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import type { ExperienceResponse } from '#shared/types/experience'
import {
  createExperienceColumns,
  ExperienceDeleteDialog,
  ExperienceFormDialog,
  useExperiences,
} from '~/features/experiences'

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

const isFormOpen = ref(false)
const editingExperience = ref<ExperienceResponse | null>(null)

const isDeleteOpen = ref(false)
const deletingExperience = ref<ExperienceResponse | null>(null)

const columns = createExperienceColumns({
  onEdit: openEditForm,
  onDelete: openDeleteDialog,
})

function openCreateForm() {
  editingExperience.value = null
  isFormOpen.value = true
}

function openEditForm(experience: ExperienceResponse) {
  editingExperience.value = experience
  isFormOpen.value = true
}

function openDeleteDialog(experience: ExperienceResponse) {
  deletingExperience.value = experience
  isDeleteOpen.value = true
}

function onDeleted() {
  if (experiences.value.length === 1 && page.value > 1) page.value -= 1
  else fetchExperiences()
}

onMounted(fetchExperiences)
</script>

<template>
  <div class="space-y-4">
    <AdminPageHeader
      title="Experiences"
      description="Manage the work history shown on your portfolio."
    >
      <Button @click="openCreateForm"> Add experience </Button>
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
      :columns="columns"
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

    <ExperienceFormDialog
      v-model:open="isFormOpen"
      :experience="editingExperience"
      @saved="fetchExperiences"
    />

    <ExperienceDeleteDialog
      v-model:open="isDeleteOpen"
      :experience="deletingExperience"
      @deleted="onDeleted"
    />
  </div>
</template>

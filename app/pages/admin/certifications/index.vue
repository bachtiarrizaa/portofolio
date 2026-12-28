<script setup lang="ts">
import { Award } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import type { CertificationResponse } from '#shared/types/certification'
import {
  CertificationDeleteDialog,
  CertificationFormDialog,
  CertificationPreviewDialog,
  createCertificationColumns,
  useCertifications,
} from '~/features/certifications'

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

const isFormOpen = ref(false)
const editingCertification = ref<CertificationResponse | null>(null)

const isDeleteOpen = ref(false)
const deletingCertification = ref<CertificationResponse | null>(null)

const isPreviewOpen = ref(false)
const previewingCertification = ref<CertificationResponse | null>(null)

const columns = createCertificationColumns({
  onPreview: openPreview,
  onEdit: openEditForm,
  onDelete: openDeleteDialog,
})

function openPreview(certification: CertificationResponse) {
  previewingCertification.value = certification
  isPreviewOpen.value = true
}

function openCreateForm() {
  editingCertification.value = null
  isFormOpen.value = true
}

function openEditForm(certification: CertificationResponse) {
  editingCertification.value = certification
  isFormOpen.value = true
}

function openDeleteDialog(certification: CertificationResponse) {
  deletingCertification.value = certification
  isDeleteOpen.value = true
}

onMounted(fetchCertifications)
</script>

<template>
  <div class="space-y-4">
    <AdminPageHeader
      title="Certifications"
      description="Manage the certifications shown on your portfolio."
    >
      <Button @click="openCreateForm"> Add certification </Button>
    </AdminPageHeader>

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
      :error="hasError"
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
                  : 'Add your first certification to show it on your portfolio.'
              }}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </template>
    </DataTable>

    <CertificationPreviewDialog
      v-model:open="isPreviewOpen"
      :certification="previewingCertification"
    />

    <CertificationFormDialog
      v-model:open="isFormOpen"
      :certification="editingCertification"
      @saved="fetchCertifications"
    />

    <CertificationDeleteDialog
      v-model:open="isDeleteOpen"
      :certification="deletingCertification"
      @deleted="fetchCertifications"
    />
  </div>
</template>

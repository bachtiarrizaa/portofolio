<script setup lang="ts">
import { FolderKanban } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import type { ProjectListItem } from '#shared/types/project'
import {
  createProjectColumns,
  ProjectDeleteDialog,
  ProjectDetailDialog,
  ProjectFormDialog,
  useProjects,
} from '~/features/projects'

definePageMeta({ layout: 'admin' })

useHead({ title: 'Projects · Admin' })

const {
  projects,
  total,
  page,
  perPage,
  search,
  debouncedSearch,
  isLoading,
  hasError,
  fetchProjects,
  showFirstPage,
  toggleFeatured,
  togglePublished,
} = useProjects()

const isFormOpen = ref(false)
const editingProject = ref<ProjectListItem | null>(null)

const isDeleteOpen = ref(false)
const deletingProject = ref<ProjectListItem | null>(null)

const isDetailOpen = ref(false)
const viewingProject = ref<ProjectListItem | null>(null)

const columns = createProjectColumns({
  onToggleFeatured: toggleFeatured,
  onTogglePublished: togglePublished,
  onView: openDetail,
  onEdit: openEditForm,
  onDelete: openDeleteDialog,
})

function openDetail(project: ProjectListItem) {
  viewingProject.value = project
  isDetailOpen.value = true
}

function openCreateForm() {
  editingProject.value = null
  isFormOpen.value = true
}

function openEditForm(project: ProjectListItem) {
  editingProject.value = project
  isFormOpen.value = true
}

function openDeleteDialog(project: ProjectListItem) {
  deletingProject.value = project
  isDeleteOpen.value = true
}

onMounted(fetchProjects)
</script>

<template>
  <div class="space-y-4">
    <AdminPageHeader title="Projects" description="Manage the projects shown on your portfolio.">
      <Button @click="openCreateForm"> Add project </Button>
    </AdminPageHeader>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <DataTablePageSize v-model="perPage" />
      <DataTableSearch v-model="search" placeholder="Search projects" class="w-full sm:max-w-xs" />
    </div>

    <DataTable
      v-model:page="page"
      :columns="columns"
      :data="projects"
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
              <FolderKanban />
            </EmptyMedia>
            <EmptyTitle>{{ hasError ? 'Could not load projects' : 'No projects yet' }}</EmptyTitle>
            <EmptyDescription>
              {{
                hasError
                  ? 'Something went wrong while loading your projects.'
                  : 'Add your first project to show it on your portfolio.'
              }}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </template>
    </DataTable>

    <ProjectDetailDialog
      v-model:open="isDetailOpen"
      :project="viewingProject"
      @edit="openEditForm"
    />

    <ProjectFormDialog
      v-model:open="isFormOpen"
      :project="editingProject"
      @created="showFirstPage"
      @updated="fetchProjects"
    />

    <ProjectDeleteDialog
      v-model:open="isDeleteOpen"
      :project="deletingProject"
      @deleted="fetchProjects"
    />
  </div>
</template>

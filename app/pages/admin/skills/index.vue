<script setup lang="ts">
import type { SkillResponse } from '#shared/types/skill'
import type { SkillCategoryResponse } from '#shared/types/skill-category'
import { Wrench } from '@lucide/vue'
import { Accordion } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import {
  SkillCategoryDeleteDialog,
  SkillCategoryFormDialog,
  SkillCategoryItem,
  SkillDeleteDialog,
  SkillFormDialog,
  useSkillCategories,
} from '~/features/skills'

definePageMeta({ layout: 'admin' })

useHead({ title: 'Skills · Admin' })

const {
  categories,
  total,
  page,
  perPage,
  search,
  appliedSearch,
  isSearching,
  openIds,
  firstRow,
  isLoading,
  hasError,
  fetchCategories,
  openCategory,
  showLastPage,
  moveCategory,
} = useSkillCategories()

const isCategoryFormOpen = ref(false)
const editingCategory = ref<SkillCategoryResponse | null>(null)

const isSkillFormOpen = ref(false)
const editingSkill = ref<SkillResponse | null>(null)
const skillCategory = ref<SkillCategoryResponse | null>(null)

const isCategoryDeleteOpen = ref(false)
const deletingCategory = ref<SkillCategoryResponse | null>(null)

const isSkillDeleteOpen = ref(false)
const deletingSkill = ref<SkillResponse | null>(null)

function openCategoryForm(category: SkillCategoryResponse | null) {
  editingCategory.value = category
  isCategoryFormOpen.value = true
}

function openSkillForm(category: SkillCategoryResponse, skill: SkillResponse | null) {
  skillCategory.value = category
  editingSkill.value = skill
  isSkillFormOpen.value = true
}

function openCategoryDelete(category: SkillCategoryResponse) {
  deletingCategory.value = category
  isCategoryDeleteOpen.value = true
}

function openSkillDelete(skill: SkillResponse) {
  deletingSkill.value = skill
  isSkillDeleteOpen.value = true
}

function onCategorySaved() {
  return editingCategory.value ? fetchCategories() : showLastPage()
}

async function onSkillSaved() {
  const createdIn = editingSkill.value ? null : skillCategory.value?.id
  await fetchCategories()

  if (createdIn) openCategory(createdIn)
}

onMounted(fetchCategories)
</script>

<template>
  <div class="space-y-4">
    <AdminPageHeader title="Skills" description="Manage the skills shown on your portfolio.">
      <Button @click="openCategoryForm(null)"> Add Category </Button>
    </AdminPageHeader>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <DataTablePageSize v-model="perPage" />
      <DataTableSearch v-model="search" placeholder="Search skills" class="w-full sm:max-w-xs" />
    </div>

    <div
      v-if="categories.length || isLoading || (appliedSearch && !hasError)"
      class="overflow-hidden rounded-lg border"
    >
      <div
        class="bg-primary text-primary-foreground flex h-10 items-center justify-between px-4 text-sm font-semibold"
      >
        <span>Category</span>
        <span>Action</span>
      </div>

      <Accordion v-if="categories.length" v-model="openIds" type="multiple" :aria-busy="isLoading">
        <SkillCategoryItem
          v-for="(category, index) in categories"
          :key="category.id"
          :category="category"
          :is-first="isSearching || firstRow + index === 0"
          :is-last="isSearching || firstRow + index === total - 1"
          @add-skill="openSkillForm(category, null)"
          @edit="openCategoryForm(category)"
          @move="(direction) => moveCategory(category.id, direction)"
          @delete="openCategoryDelete(category)"
          @edit-skill="(skill) => openSkillForm(category, skill)"
          @delete-skill="openSkillDelete"
        />
      </Accordion>

      <p
        v-else-if="!isLoading"
        class="text-muted-foreground px-4 py-10 text-center text-sm wrap-anywhere"
      >
        No results for "{{ appliedSearch }}".
      </p>

      <div v-else class="divide-y px-4" role="status">
        <span class="sr-only">Loading skills</span>
        <div v-for="index in 3" :key="index" class="flex h-13 items-center justify-between">
          <Skeleton class="h-4 w-40" />
          <Skeleton class="h-7 w-24" />
        </div>
      </div>
    </div>

    <Empty v-else class="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Wrench />
        </EmptyMedia>
        <EmptyTitle>{{ hasError ? 'Could not load skills' : 'No skills yet' }}</EmptyTitle>
        <EmptyDescription>
          {{
            hasError
              ? 'Something went wrong while loading your skills.'
              : 'Add your first category, then add skills to it.'
          }}
        </EmptyDescription>
      </EmptyHeader>
    </Empty>

    <div v-if="categories.length" class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-muted-foreground text-sm">
        Showing
        <span class="text-foreground font-medium"
          >{{ firstRow + 1 }}–{{ firstRow + categories.length }}</span
        >
        of
        <span class="text-foreground font-medium">{{ total }}</span>
        results
      </p>
      <DataTablePagination v-model:page="page" :total="total" :page-size="perPage" />
    </div>

    <SkillCategoryFormDialog
      v-model:open="isCategoryFormOpen"
      :category="editingCategory"
      @saved="onCategorySaved"
    />

    <SkillFormDialog
      v-model:open="isSkillFormOpen"
      :skill="editingSkill"
      :category="skillCategory"
      @saved="onSkillSaved"
    />

    <SkillCategoryDeleteDialog
      v-model:open="isCategoryDeleteOpen"
      :category="deletingCategory"
      @deleted="fetchCategories"
    />

    <SkillDeleteDialog
      v-model:open="isSkillDeleteOpen"
      :skill="deletingSkill"
      @deleted="fetchCategories"
    />
  </div>
</template>

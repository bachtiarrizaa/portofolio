<script setup lang="ts">
import type { FieldErrors } from '#shared/types/api'
import type { ProjectResponse } from '#shared/types/project'
import type { SkillCategoryResponse } from '#shared/types/skill-category'
import { slugify } from '#shared/utils/slugify'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { ProjectFormValues } from '../form'
import ProjectSkillsSelect from './ProjectSkillsSelect.vue'

const props = defineProps<{
  errors: FieldErrors
  disabled: boolean
  categories: SkillCategoryResponse[]
  project: ProjectResponse | null
  skillsLoading: boolean
  skillsError: boolean
}>()

const form = defineModel<ProjectFormValues>('form', { required: true })

const slug = computed(() => {
  if (!form.value.title.trim()) return ''

  const newSlug = slugify(form.value.title)

  return props.project && slugify(props.project.title) === newSlug ? props.project.slug : newSlug
})

const brokenSlug = computed(() =>
  props.project?.isPublished && slug.value && slug.value !== props.project.slug
    ? props.project.slug
    : null,
)
</script>

<template>
  <FieldGroup class="gap-4">
    <div class="grid gap-4 sm:grid-cols-2">
      <Field :data-invalid="!!errors.title || undefined">
        <FieldLabel for="project-title">Title *</FieldLabel>
        <Input
          id="project-title"
          v-model="form.title"
          placeholder="e.g. Inventory API"
          :disabled="disabled"
          :aria-invalid="!!errors.title || undefined"
        />
        <FieldDescription v-if="slug" class="break-all">/projects/{{ slug }}</FieldDescription>
        <p v-if="brokenSlug" class="text-sm break-all text-amber-600 dark:text-amber-400">
          Links to /projects/{{ brokenSlug }} will stop working.
        </p>
        <FieldError :errors="errors.title" />
      </Field>
      <Field :data-invalid="!!errors.role || undefined">
        <FieldLabel for="project-role">Role</FieldLabel>
        <Input
          id="project-role"
          v-model="form.role"
          placeholder="e.g. Backend Developer"
          :disabled="disabled"
          :aria-invalid="!!errors.role || undefined"
        />
        <FieldError :errors="errors.role" />
      </Field>
    </div>
    <Field :data-invalid="!!errors.summary || undefined">
      <FieldLabel for="project-summary">Summary</FieldLabel>
      <Textarea
        id="project-summary"
        v-model="form.summary"
        placeholder="Short text shown on the project card"
        :disabled="disabled"
        :aria-invalid="!!errors.summary || undefined"
      />
      <FieldError :errors="errors.summary" />
    </Field>
    <Field :data-invalid="!!errors.skillIds || undefined">
      <FieldLabel for="project-skills">Skills</FieldLabel>
      <ProjectSkillsSelect
        id="project-skills"
        v-model="form.skillIds"
        :categories="categories"
        :project-skills="project?.skills ?? []"
        :loading="skillsLoading"
        :error="skillsError"
        :disabled="disabled"
      />
      <FieldError :errors="errors.skillIds" />
    </Field>
    <div class="grid gap-4 sm:grid-cols-2">
      <Field :data-invalid="!!errors.startedOn || undefined">
        <FieldLabel for="project-startedOn">Started</FieldLabel>
        <DatePicker
          id="project-startedOn"
          v-model="form.startedOn"
          clearable
          :disabled="disabled"
          :aria-invalid="!!errors.startedOn || undefined"
        />
        <FieldError :errors="errors.startedOn" />
      </Field>
      <Field :data-invalid="!!errors.finishedOn || undefined">
        <FieldLabel for="project-finishedOn">Finished</FieldLabel>
        <DatePicker
          id="project-finishedOn"
          v-model="form.finishedOn"
          clearable
          :disabled="disabled"
          :aria-invalid="!!errors.finishedOn || undefined"
        />
        <FieldDescription>Leave empty if ongoing.</FieldDescription>
        <FieldError :errors="errors.finishedOn" />
      </Field>
    </div>
  </FieldGroup>
</template>

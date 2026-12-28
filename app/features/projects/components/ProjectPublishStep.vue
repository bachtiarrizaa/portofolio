<script setup lang="ts">
import type { FieldErrors } from '#shared/types/api'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import type { ProjectFormValues } from '../form'

defineProps<{
  errors: FieldErrors
  disabled: boolean
}>()

const form = defineModel<ProjectFormValues>('form', { required: true })
</script>

<template>
  <FieldGroup class="gap-4">
    <div class="grid gap-4 sm:grid-cols-2">
      <Field :data-invalid="!!errors.demoUrl || undefined">
        <FieldLabel for="project-demoUrl">Demo URL</FieldLabel>
        <Input
          id="project-demoUrl"
          v-model="form.demoUrl"
          placeholder="https://"
          :disabled="disabled"
          :aria-invalid="!!errors.demoUrl || undefined"
        />
        <FieldError :errors="errors.demoUrl" />
      </Field>
      <Field :data-invalid="!!errors.repoUrl || undefined">
        <FieldLabel for="project-repoUrl">Repository URL</FieldLabel>
        <Input
          id="project-repoUrl"
          v-model="form.repoUrl"
          placeholder="https://"
          :disabled="disabled"
          :aria-invalid="!!errors.repoUrl || undefined"
        />
        <FieldError :errors="errors.repoUrl" />
      </Field>
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel for="project-isPublished">Published</FieldLabel>
          <FieldDescription>Visible to everyone on your portfolio.</FieldDescription>
        </FieldContent>
        <Switch id="project-isPublished" v-model="form.isPublished" :disabled="disabled" />
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel for="project-isFeatured">Featured</FieldLabel>
          <FieldDescription>Shown on the landing page once published.</FieldDescription>
        </FieldContent>
        <Switch id="project-isFeatured" v-model="form.isFeatured" :disabled="disabled" />
      </Field>
    </div>
  </FieldGroup>
</template>

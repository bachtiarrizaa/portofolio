<script setup lang="ts">
import type { FieldErrors } from '#shared/types/api'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import type { ProjectFormValues } from '../form'

defineProps<{
  errors: FieldErrors
  disabled: boolean
}>()

const form = defineModel<ProjectFormValues>('form', { required: true })
</script>

<template>
  <FieldGroup class="gap-4">
    <Field :data-invalid="!!errors.problem || undefined">
      <FieldLabel for="project-problem">Problem</FieldLabel>
      <Textarea
        id="project-problem"
        v-model="form.problem"
        placeholder="What needed to be solved?"
        class="min-h-24"
        :disabled="disabled"
        :aria-invalid="!!errors.problem || undefined"
      />
      <FieldError :errors="errors.problem" />
    </Field>
    <Field :data-invalid="!!errors.solution || undefined">
      <FieldLabel for="project-solution">Solution</FieldLabel>
      <Textarea
        id="project-solution"
        v-model="form.solution"
        placeholder="What did you build, and why that way?"
        class="min-h-24"
        :disabled="disabled"
        :aria-invalid="!!errors.solution || undefined"
      />
      <FieldError :errors="errors.solution" />
    </Field>
    <Field :data-invalid="!!errors.result || undefined">
      <FieldLabel for="project-result">Result</FieldLabel>
      <Textarea
        id="project-result"
        v-model="form.result"
        placeholder="What changed afterwards?"
        class="min-h-24"
        :disabled="disabled"
        :aria-invalid="!!errors.result || undefined"
      />
      <FieldError :errors="errors.result" />
    </Field>
  </FieldGroup>
</template>

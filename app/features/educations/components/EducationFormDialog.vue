<script setup lang="ts">
import type { EducationResponse } from '#shared/types/education'
import { LoaderCircle } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useEducationMutations } from '../composables/useEducationMutations'
import { educationFormSchema, toEducationFormValues } from '../form'

const props = defineProps<{
  education?: EducationResponse | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })

const { createEducation, updateEducation } = useEducationMutations()

const form = reactive(toEducationFormValues())

const isEdit = computed(() => !!props.education)

const { fieldErrors, isSubmitting, submit, clearErrors } = useFormSubmit(
  educationFormSchema,
  async (data) => {
    const response = props.education
      ? await updateEducation(props.education.id, data)
      : await createEducation(data)

    notify.success(response.message)
    open.value = false
    emit('saved')
  },
)

watch(open, (value) => {
  if (!value) return

  Object.assign(form, toEducationFormValues(props.education))
  clearErrors()
})

function onOpenChange(value: boolean) {
  if (!isSubmitting.value) open.value = value
}

function onSubmit() {
  submit(form)
}
</script>

<template>
  <Dialog :open="open" @update:open="onOpenChange">
    <DialogContent class="sm:max-w-lg">
      <form class="grid gap-6" novalidate @submit.prevent="onSubmit">
        <DialogHeader>
          <DialogTitle>{{ isEdit ? 'Edit education' : 'Add education' }}</DialogTitle>
          <DialogDescription>
            {{
              isEdit
                ? 'Update the details of this education.'
                : 'Add a school or degree to your portfolio.'
            }}
          </DialogDescription>
        </DialogHeader>

        <FieldGroup class="gap-4">
          <Field :data-invalid="!!fieldErrors.institution || undefined">
            <FieldLabel for="education-institution">Institution *</FieldLabel>
            <Input
              id="education-institution"
              v-model="form.institution"
              placeholder="e.g. University of Indonesia"
              :disabled="isSubmitting"
              :aria-invalid="!!fieldErrors.institution || undefined"
            />
            <FieldError :errors="fieldErrors.institution" />
          </Field>

          <div class="grid gap-4 sm:grid-cols-2">
            <Field :data-invalid="!!fieldErrors.degree || undefined">
              <FieldLabel for="education-degree">Degree</FieldLabel>
              <Input
                id="education-degree"
                v-model="form.degree"
                placeholder="e.g. Bachelor"
                :disabled="isSubmitting"
                :aria-invalid="!!fieldErrors.degree || undefined"
              />
              <FieldError :errors="fieldErrors.degree" />
            </Field>

            <Field :data-invalid="!!fieldErrors.fieldOfStudy || undefined">
              <FieldLabel for="education-field-of-study">Field of study</FieldLabel>
              <Input
                id="education-field-of-study"
                v-model="form.fieldOfStudy"
                placeholder="e.g. Computer Science"
                :disabled="isSubmitting"
                :aria-invalid="!!fieldErrors.fieldOfStudy || undefined"
              />
              <FieldError :errors="fieldErrors.fieldOfStudy" />
            </Field>
          </div>

          <div class="grid gap-3">
            <div class="grid gap-4 sm:grid-cols-2">
              <Field :data-invalid="!!fieldErrors.startedOn || undefined">
                <FieldLabel for="education-started-on">Start date *</FieldLabel>
                <DatePicker
                  id="education-started-on"
                  v-model="form.startedOn"
                  :disabled="isSubmitting"
                  :aria-invalid="!!fieldErrors.startedOn || undefined"
                />
                <FieldError :errors="fieldErrors.startedOn" />
              </Field>

              <Field :data-invalid="!!fieldErrors.endedOn || undefined">
                <FieldLabel for="education-ended-on">End date</FieldLabel>
                <DatePicker
                  id="education-ended-on"
                  v-model="form.endedOn"
                  :placeholder="form.isCurrent ? 'Present' : 'Pick a date'"
                  :disabled="isSubmitting || form.isCurrent"
                  :aria-invalid="!!fieldErrors.endedOn || undefined"
                />
                <FieldError :errors="fieldErrors.endedOn" />
              </Field>
            </div>

            <Field orientation="horizontal">
              <Checkbox
                id="education-is-current"
                v-model="form.isCurrent"
                :disabled="isSubmitting"
                @update:model-value="(checked) => checked && (form.endedOn = null)"
              />
              <FieldLabel for="education-is-current" class="font-normal">
                I currently study here
              </FieldLabel>
            </Field>
          </div>

          <Field :data-invalid="!!fieldErrors.description || undefined">
            <FieldLabel for="education-description">Description</FieldLabel>
            <Textarea
              id="education-description"
              v-model="form.description"
              placeholder="What did you study or achieve?"
              class="min-h-24"
              :disabled="isSubmitting"
              :aria-invalid="!!fieldErrors.description || undefined"
            />
            <FieldError :errors="fieldErrors.description" />
          </Field>
        </FieldGroup>

        <DialogFooter>
          <DialogClose as-child>
            <Button type="button" variant="outline" :disabled="isSubmitting">Cancel</Button>
          </DialogClose>
          <Button type="submit" class="relative" :disabled="isSubmitting" :aria-busy="isSubmitting">
            <span :class="{ invisible: isSubmitting }">{{ isEdit ? 'Save changes' : 'Save' }}</span>
            <template v-if="isSubmitting">
              <LoaderCircle class="absolute animate-spin" aria-hidden="true" />
              <span class="sr-only">Saving</span>
            </template>
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>

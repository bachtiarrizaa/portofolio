<script setup lang="ts">
import type { ExperienceResponse } from '#shared/types/experience'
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
import { useExperienceMutations } from '../composables/useExperienceMutations'
import { experienceFormSchema, toExperienceFormValues } from '../form'

const props = defineProps<{
  experience?: ExperienceResponse | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })

const { createExperience, updateExperience } = useExperienceMutations()

const form = reactive(toExperienceFormValues())

const isEdit = computed(() => !!props.experience)

const { fieldErrors, isSubmitting, submit, clearErrors } = useFormSubmit(
  experienceFormSchema,
  async (data) => {
    const response = props.experience
      ? await updateExperience(props.experience.id, data)
      : await createExperience(data)

    notify.success(response.message)
    open.value = false
    emit('saved')
  },
)

watch(open, (value) => {
  if (!value) return

  Object.assign(form, toExperienceFormValues(props.experience))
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
          <DialogTitle>{{ isEdit ? 'Edit experience' : 'Add experience' }}</DialogTitle>
          <DialogDescription>
            {{
              isEdit
                ? 'Update the details of this role.'
                : 'Add a role to the work history on your portfolio.'
            }}
          </DialogDescription>
        </DialogHeader>

        <FieldGroup class="gap-4">
          <Field :data-invalid="!!fieldErrors.position || undefined">
            <FieldLabel for="experience-position">Position *</FieldLabel>
            <Input
              id="experience-position"
              v-model="form.position"
              placeholder="e.g. Frontend Developer"
              :disabled="isSubmitting"
              :aria-invalid="!!fieldErrors.position || undefined"
            />
            <FieldError :errors="fieldErrors.position" />
          </Field>

          <Field :data-invalid="!!fieldErrors.company || undefined">
            <FieldLabel for="experience-company">Company *</FieldLabel>
            <Input
              id="experience-company"
              v-model="form.company"
              placeholder="e.g. Acme Studio"
              :disabled="isSubmitting"
              :aria-invalid="!!fieldErrors.company || undefined"
            />
            <FieldError :errors="fieldErrors.company" />
          </Field>

          <Field :data-invalid="!!fieldErrors.location || undefined">
            <FieldLabel for="experience-location">Location</FieldLabel>
            <Input
              id="experience-location"
              v-model="form.location"
              placeholder="e.g. Jakarta, Indonesia"
              :disabled="isSubmitting"
              :aria-invalid="!!fieldErrors.location || undefined"
            />
            <FieldError :errors="fieldErrors.location" />
          </Field>

          <div class="grid gap-3">
            <div class="grid gap-4 sm:grid-cols-2">
              <Field :data-invalid="!!fieldErrors.startedOn || undefined">
                <FieldLabel for="experience-started-on">Start date *</FieldLabel>
                <DatePicker
                  id="experience-started-on"
                  v-model="form.startedOn"
                  :disabled="isSubmitting"
                  :aria-invalid="!!fieldErrors.startedOn || undefined"
                />
                <FieldError :errors="fieldErrors.startedOn" />
              </Field>

              <Field :data-invalid="!!fieldErrors.endedOn || undefined">
                <FieldLabel for="experience-ended-on">End date</FieldLabel>
                <DatePicker
                  id="experience-ended-on"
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
                id="experience-is-current"
                v-model="form.isCurrent"
                :disabled="isSubmitting"
                @update:model-value="(checked) => checked && (form.endedOn = null)"
              />
              <FieldLabel for="experience-is-current" class="font-normal">
                I currently work here
              </FieldLabel>
            </Field>
          </div>

          <Field :data-invalid="!!fieldErrors.description || undefined">
            <FieldLabel for="experience-description">Description</FieldLabel>
            <Textarea
              id="experience-description"
              v-model="form.description"
              placeholder="What did you work on?"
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

<script setup lang="ts">
import type { SkillCategoryResponse } from '#shared/types/skill-category'
import { skillCategorySchema } from '#shared/schemas/skill-category'
import { LoaderCircle } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useSkillCategoryMutations } from '../composables/useSkillCategoryMutations'

const props = defineProps<{
  category: SkillCategoryResponse | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })

const { createCategory, updateCategory } = useSkillCategoryMutations()

const form = reactive({ name: '' })

const isEdit = computed(() => !!props.category)

const { fieldErrors, isSubmitting, submit, clearErrors } = useFormSubmit(
  skillCategorySchema,
  async (data) => {
    const response = props.category
      ? await updateCategory(props.category.id, data)
      : await createCategory(data)

    notify.success(response.message)
    open.value = false
    emit('saved')
  },
)

watch(open, (value) => {
  if (!value) return

  form.name = props.category?.name ?? ''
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
    <DialogContent class="sm:max-w-md">
      <form class="grid gap-6" novalidate @submit.prevent="onSubmit">
        <DialogHeader>
          <DialogTitle>{{ isEdit ? 'Edit category' : 'Add category' }}</DialogTitle>
          <DialogDescription>
            {{ isEdit ? 'Update the name of this category.' : 'Group related skills together.' }}
          </DialogDescription>
        </DialogHeader>

        <Field :data-invalid="!!fieldErrors.name || undefined">
          <FieldLabel for="skill-category-name">Name *</FieldLabel>
          <Input
            id="skill-category-name"
            v-model="form.name"
            placeholder="e.g. Backend"
            :disabled="isSubmitting"
            :aria-invalid="!!fieldErrors.name || undefined"
          />
          <FieldError :errors="fieldErrors.name" />
        </Field>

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

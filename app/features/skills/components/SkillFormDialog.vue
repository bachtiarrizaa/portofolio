<script setup lang="ts">
import type { SkillResponse } from '#shared/types/skill'
import type { SkillCategoryResponse } from '#shared/types/skill-category'
import { updateSkillSchema } from '#shared/schemas/skill'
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
import { useSkillMutations } from '../composables/useSkillMutations'

const props = defineProps<{
  skill: SkillResponse | null
  category: SkillCategoryResponse | null
}>()

const emit = defineEmits<{
  saved: []
}>()

const open = defineModel<boolean>('open', { default: false })

const { createSkill, updateSkill } = useSkillMutations()

const form = reactive({ name: '' })

const isEdit = computed(() => !!props.skill)

const { fieldErrors, isSubmitting, submit, clearErrors } = useFormSubmit(
  updateSkillSchema,
  async (data) => {
    const response = props.skill
      ? await updateSkill(props.skill.id, data)
      : await createSkill({ ...data, categoryId: props.category!.id })

    notify.success(response.message)
    open.value = false
    emit('saved')
  },
)

watch(open, (value) => {
  if (!value) return

  form.name = props.skill?.name ?? ''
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
          <DialogTitle class="wrap-anywhere">{{
            isEdit ? 'Edit skill' : `Add skill to ${category?.name}`
          }}</DialogTitle>
          <DialogDescription>
            {{ isEdit ? 'Update the name of this skill.' : 'Add a skill to your portfolio.' }}
          </DialogDescription>
        </DialogHeader>

        <Field :data-invalid="!!fieldErrors.name || undefined">
          <FieldLabel for="skill-name">Name *</FieldLabel>
          <Input
            id="skill-name"
            v-model="form.name"
            placeholder="e.g. PostgreSQL"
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

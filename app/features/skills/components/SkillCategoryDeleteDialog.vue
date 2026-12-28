<script setup lang="ts">
import type { SkillCategoryResponse } from '#shared/types/skill-category'
import { LoaderCircle } from '@lucide/vue'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useSkillCategoryMutations } from '../composables/useSkillCategoryMutations'

const props = defineProps<{
  category: SkillCategoryResponse | null
}>()

const emit = defineEmits<{
  deleted: []
}>()

const open = defineModel<boolean>('open', { default: false })

const { deleteCategory } = useSkillCategoryMutations()

const isDeleting = ref(false)

function onOpenChange(value: boolean) {
  if (!isDeleting.value) open.value = value
}

async function onConfirm() {
  if (!props.category) return

  isDeleting.value = true

  try {
    const response = await deleteCategory(props.category.id)
    notify.success(response.message)
    open.value = false
    emit('deleted')
  } catch (error) {
    notify.error(toApiError(error)?.message ?? 'Something went wrong. Please try again.')
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <AlertDialog :open="open" @update:open="onOpenChange">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Delete this category?</AlertDialogTitle>
        <AlertDialogDescription>
          <span class="text-foreground font-medium">
            {{ category?.name }}
          </span>
          will be permanently removed from your portfolio. This action cannot be undone.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="isDeleting">Cancel</AlertDialogCancel>
        <Button
          class="bg-destructive hover:bg-destructive/90 relative text-white"
          :disabled="isDeleting"
          :aria-busy="isDeleting"
          @click="onConfirm"
        >
          <span :class="{ invisible: isDeleting }">Delete</span>
          <template v-if="isDeleting">
            <LoaderCircle class="absolute animate-spin" aria-hidden="true" />
            <span class="sr-only">Deleting</span>
          </template>
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

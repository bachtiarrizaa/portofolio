<script setup lang="ts">
import type { ProjectListItem } from '#shared/types/project'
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
import { useProjectMutations } from '../composables/useProjectMutations'

const props = defineProps<{
  project: ProjectListItem | null
}>()

const emit = defineEmits<{
  deleted: []
}>()

const open = defineModel<boolean>('open', { default: false })

const { deleteProject } = useProjectMutations()

const isDeleting = ref(false)

function onOpenChange(value: boolean) {
  if (!isDeleting.value) open.value = value
}

async function onConfirm() {
  if (!props.project) return

  isDeleting.value = true

  try {
    const response = await deleteProject(props.project.id)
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
        <AlertDialogTitle>Delete this project?</AlertDialogTitle>
        <AlertDialogDescription>
          <span class="text-foreground font-medium">
            {{ project?.title }}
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

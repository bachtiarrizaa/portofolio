<script setup lang="ts">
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
import { useAuth } from '~/features/auth'

const open = defineModel<boolean>('open', { default: false })

const { logout } = useAuth()

const isLoggingOut = ref(false)

async function onConfirm() {
  isLoggingOut.value = true

  try {
    notify.success(await logout())
  } catch (error) {
    notify.error(toApiError(error)?.message ?? 'Something went wrong. Please try again.')
  } finally {
    isLoggingOut.value = false
    open.value = false
  }

  await navigateTo('/admin/login')
}
</script>

<template>
  <AlertDialog v-model:open="open">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
        <AlertDialogDescription>
          You can log back in anytime to pick up where you left off.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="isLoggingOut">Cancel</AlertDialogCancel>
        <Button :disabled="isLoggingOut" @click="onConfirm">
          <LoaderCircle v-if="isLoggingOut" class="animate-spin" aria-hidden="true" />
          Log out
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

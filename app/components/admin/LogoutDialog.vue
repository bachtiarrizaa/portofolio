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

const { logout, isLoggedIn } = useAuth()

const isLoggingOut = ref(false)

function onOpenChange(value: boolean) {
  if (!isLoggingOut.value) open.value = value
}

async function onConfirm() {
  isLoggingOut.value = true

  try {
    notify.success(await logout())
  } catch (error) {
    notify.error(toApiError(error)?.message ?? 'Something went wrong. Please try again.')
    if (isLoggedIn.value) return
  } finally {
    isLoggingOut.value = false
  }

  open.value = false
  await navigateTo('/admin/login')
}
</script>

<template>
  <AlertDialog :open="open" @update:open="onOpenChange">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Are you sure you want to log out?</AlertDialogTitle>
        <AlertDialogDescription>
          You can log back in anytime to pick up where you left off.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="isLoggingOut">Cancel</AlertDialogCancel>
        <Button
          class="relative"
          :disabled="isLoggingOut"
          :aria-busy="isLoggingOut"
          @click="onConfirm"
        >
          <span :class="{ invisible: isLoggingOut }">Log out</span>
          <template v-if="isLoggingOut">
            <LoaderCircle class="absolute animate-spin" aria-hidden="true" />
            <span class="sr-only">Logging out</span>
          </template>
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

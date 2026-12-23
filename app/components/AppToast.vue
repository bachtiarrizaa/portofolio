<script setup lang="ts">
import { CircleCheck, CircleX, X } from '@lucide/vue'
import { Button } from '@/components/ui/button'

export type AppToastType = 'success' | 'error'

const props = defineProps<{
  type: AppToastType
  message: string
  title?: string
  isPaused?: boolean
}>()

const emit = defineEmits<{
  closeToast: []
}>()

const variants = {
  success: {
    icon: CircleCheck,
    title: 'Success',
    strip: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
  error: {
    icon: CircleX,
    title: 'Error',
    strip: 'bg-red-500',
    text: 'text-red-600 dark:text-red-400',
  },
} as const

const variant = computed(() => variants[props.type])
</script>

<template>
  <div
    class="bg-popover text-popover-foreground flex w-full overflow-hidden rounded-lg border shadow-md"
  >
    <div :class="['flex w-12 shrink-0 items-center justify-center', variant.strip]">
      <component :is="variant.icon" class="size-6 text-white" aria-hidden="true" />
    </div>

    <div class="min-w-0 flex-1 px-4 py-2">
      <p :class="['text-sm font-medium', variant.text]">{{ title ?? variant.title }}</p>
      <p class="text-muted-foreground text-sm">{{ message }}</p>
    </div>

    <div class="flex shrink-0 items-center pr-2">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="text-muted-foreground"
        aria-label="Close notification"
        @click="emit('closeToast')"
      >
        <X aria-hidden="true" />
      </Button>
    </div>
  </div>
</template>

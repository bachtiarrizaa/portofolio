<script setup lang="ts">
import { Star } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

defineProps<{
  title: string
  isFeatured: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <Button
        variant="ghost"
        size="icon-sm"
        class="cursor-pointer"
        :aria-label="`Feature ${title}`"
        :aria-pressed="isFeatured"
        @click="emit('toggle')"
      >
        <Star :class="isFeatured ? 'fill-amber-400 text-amber-500' : 'text-muted-foreground'" />
      </Button>
    </TooltipTrigger>
    <TooltipContent>{{ isFeatured ? 'Remove from featured' : 'Mark as featured' }}</TooltipContent>
  </Tooltip>
</template>

<script setup lang="ts">
import { ArrowDown, ArrowUp, MoreHorizontal, Pencil, Trash2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

defineProps<{
  name: string
  movable?: boolean
  isFirst?: boolean
  isLast?: boolean
}>()

const emit = defineEmits<{
  edit: []
  move: [direction: 'up' | 'down']
  delete: []
}>()
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="outline" size="icon-sm" :aria-label="`Open menu for ${name}`">
        <MoreHorizontal />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem @select="emit('edit')">
        <Pencil />
        Edit
      </DropdownMenuItem>
      <template v-if="movable">
        <DropdownMenuItem :disabled="isFirst" @select="emit('move', 'up')">
          <ArrowUp />
          Move up
        </DropdownMenuItem>
        <DropdownMenuItem :disabled="isLast" @select="emit('move', 'down')">
          <ArrowDown />
          Move down
        </DropdownMenuItem>
      </template>
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" @select="emit('delete')">
        <Trash2 />
        Delete
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>

<script setup lang="ts">
import type { ProjectListItem } from '#shared/types/project'
import { ImageIcon } from '@lucide/vue'

defineProps<{
  project: ProjectListItem
}>()

const emit = defineEmits<{
  view: []
}>()
</script>

<template>
  <div class="flex items-center gap-3">
    <img
      v-if="project.coverImage"
      :src="project.coverImage"
      alt=""
      class="h-10 w-16 shrink-0 rounded-md border object-cover"
    />
    <div
      v-else
      class="bg-muted text-muted-foreground flex h-10 w-16 shrink-0 items-center justify-center rounded-md border"
    >
      <ImageIcon class="size-4" aria-hidden="true" />
    </div>
    <div class="max-w-56 min-w-0">
      <button
        type="button"
        class="hover:text-primary focus-visible:text-primary block max-w-full cursor-pointer truncate font-medium outline-none hover:underline focus-visible:underline"
        :title="project.title"
        @click="emit('view')"
      >
        {{ project.title }}
      </button>
      <p v-if="project.role" class="text-muted-foreground truncate text-xs" :title="project.role">
        {{ project.role }}
      </p>
    </div>
  </div>
</template>

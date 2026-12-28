<script setup lang="ts">
import type { SkillResponse } from '#shared/types/skill'
import type { SkillCategoryResponse } from '#shared/types/skill-category'
import { ChevronDown, Plus } from '@lucide/vue'
import { AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import SkillActions from './SkillActions.vue'

const props = defineProps<{
  category: SkillCategoryResponse
  isFirst: boolean
  isLast: boolean
}>()

const emit = defineEmits<{
  addSkill: []
  edit: []
  move: [direction: 'up' | 'down']
  delete: []
  editSkill: [skill: SkillResponse]
  deleteSkill: [skill: SkillResponse]
}>()

const skillCount = computed(() => {
  const count = props.category.skills.length

  return `${count} ${count === 1 ? 'skill' : 'skills'}`
})
</script>

<template>
  <AccordionItem :value="category.id" class="group/category">
    <div
      class="group-data-[state=open]/category:bg-primary/5 flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 transition-colors"
    >
      <div class="min-w-0 flex-1 basis-44">
        <AccordionTrigger
          class="max-w-full flex-none cursor-pointer items-center justify-start gap-3 py-1 hover:no-underline"
        >
          <span class="min-w-0 wrap-anywhere">
            {{ category.name }}
            <span class="text-muted-foreground font-normal">· {{ skillCount }}</span>
          </span>
          <template #icon>
            <ChevronDown
              class="text-muted-foreground order-first size-4 shrink-0 transition-transform group-aria-expanded/accordion-trigger:rotate-180"
              aria-hidden="true"
            />
          </template>
        </AccordionTrigger>
      </div>
      <div class="ml-auto flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          class="text-primary hover:text-primary"
          :aria-label="`Add skill to ${category.name}`"
          @click="emit('addSkill')"
        >
          Add skill
        </Button>
        <SkillActions
          :name="category.name"
          movable
          :is-first="isFirst"
          :is-last="isLast"
          @edit="emit('edit')"
          @move="(direction) => emit('move', direction)"
          @delete="emit('delete')"
        />
      </div>
    </div>

    <AccordionContent class="pr-4 pb-3 pl-6">
      <ul v-if="category.skills.length">
        <li
          v-for="skill in category.skills"
          :key="skill.id"
          class="before:border-muted-foreground/30 after:border-muted-foreground/30 relative flex items-center gap-3 py-1 pl-7 before:absolute before:top-0 before:left-0 before:h-full before:border-l after:absolute after:top-1/2 after:left-0 after:w-5 after:border-t last:before:h-1/2"
        >
          <span class="min-w-0 flex-1 wrap-anywhere">{{ skill.name }}</span>
          <SkillActions
            :name="skill.name"
            @edit="emit('editSkill', skill)"
            @delete="emit('deleteSkill', skill)"
          />
        </li>
      </ul>
      <p v-else class="text-muted-foreground py-4 pr-2 text-center">
        No skills yet. Click <span class="text-foreground font-medium">Add skill</span> to add the
        first one.
      </p>
    </AccordionContent>
  </AccordionItem>
</template>

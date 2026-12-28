<script setup lang="ts">
import type { SkillResponse } from '#shared/types/skill'
import type { SkillCategoryResponse } from '#shared/types/skill-category'
import { Check, X } from '@lucide/vue'
import { ComboboxInput } from 'reka-ui'
import { Badge } from '@/components/ui/badge'
import {
  Combobox,
  ComboboxAnchor,
  ComboboxGroup,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxViewport,
} from '@/components/ui/combobox'

const props = defineProps<{
  id: string
  categories: SkillCategoryResponse[]
  projectSkills: SkillResponse[]
  loading?: boolean
  error?: boolean
  disabled?: boolean
}>()

const model = defineModel<string[]>({ required: true })

const search = ref('')

const names = computed(
  () =>
    new Map(
      [...props.projectSkills, ...props.categories.flatMap((category) => category.skills)].map(
        (skill) => [skill.id, skill.name],
      ),
    ),
)

const matches = computed(() => {
  const term = search.value.trim().toLowerCase()

  return props.categories
    .map((category) => ({
      ...category,
      skills: category.skills.filter((skill) => skill.name.toLowerCase().includes(term)),
    }))
    .filter((category) => category.skills.length)
})

const emptyMessage = computed(() => {
  if (props.loading) return 'Loading skills…'
  if (props.error) return 'Could not load skills.'

  return 'No skills found. Add it on the Skills page.'
})

function onSelect(ids: unknown) {
  model.value = ids as string[]
  search.value = ''
}

function remove(id: string) {
  model.value = model.value.filter((item) => item !== id)
}

function removeLast(event: KeyboardEvent) {
  if (!event.repeat && !search.value) model.value = model.value.slice(0, -1)
}
</script>

<template>
  <Combobox
    :model-value="model"
    multiple
    ignore-filter
    open-on-click
    :disabled="disabled"
    @update:model-value="onSelect"
  >
    <ComboboxAnchor
      class="border-input focus-within:border-ring flex min-h-8 flex-wrap items-center gap-1 rounded-lg border px-1.5 py-1 transition-colors"
      :class="disabled && 'opacity-50'"
    >
      <Badge v-for="skillId in model" :key="skillId" variant="secondary" class="pr-1">
        {{ names.get(skillId) }}
        <button
          type="button"
          class="hover:text-destructive focus-visible:ring-ring pointer-events-auto cursor-pointer rounded-full outline-none focus-visible:ring-2"
          :aria-label="`Remove ${names.get(skillId)}`"
          :disabled="disabled"
          @click="remove(skillId)"
        >
          <X class="size-3" aria-hidden="true" />
        </button>
      </Badge>
      <ComboboxInput
        :id="id"
        v-model="search"
        class="placeholder:text-muted-foreground min-w-32 flex-1 bg-transparent px-1 text-base outline-none md:text-sm"
        placeholder="Search skills"
        :disabled="disabled"
        @keydown.backspace="removeLast"
      />
    </ComboboxAnchor>
    <ComboboxList align="start">
      <ComboboxViewport class="max-h-60">
        <ComboboxGroup v-for="category in matches" :key="category.id" :heading="category.name">
          <ComboboxItem
            v-for="skill in category.skills"
            :key="skill.id"
            :value="skill.id"
            :text-value="skill.name"
          >
            {{ skill.name }}
            <ComboboxItemIndicator>
              <Check />
            </ComboboxItemIndicator>
          </ComboboxItem>
        </ComboboxGroup>
        <p v-if="!matches.length" class="text-muted-foreground px-2 py-3 text-center text-sm">
          {{ emptyMessage }}
        </p>
      </ComboboxViewport>
    </ComboboxList>
  </Combobox>
</template>

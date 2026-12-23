<script setup lang="ts">
import { Check, ChevronDown } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
  ComboboxViewport,
} from '@/components/ui/combobox'

const props = withDefaults(
  defineProps<{
    options: { value: number; label: string }[]
    label: string
    searchable?: boolean
  }>(),
  {
    searchable: false,
  },
)

const model = defineModel<number>({ required: true })

const selectedLabel = computed(
  () => props.options.find((option) => option.value === model.value)?.label ?? model.value,
)

function scrollToSelected(open: boolean) {
  if (!open) return

  nextTick(() => {
    document
      .querySelector('[data-slot=combobox-item][data-state=checked]')
      ?.scrollIntoView({ block: 'center' })
  })
}
</script>

<template>
  <Combobox v-model="model" @update:open="scrollToSelected">
    <ComboboxAnchor as-child>
      <ComboboxTrigger as-child>
        <Button
          variant="outline"
          size="sm"
          class="justify-between gap-1 px-2 font-normal"
          :aria-label="label"
        >
          {{ selectedLabel }}
          <ChevronDown class="text-muted-foreground" />
        </Button>
      </ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxList :class="searchable ? 'min-w-36' : 'min-w-24'">
      <ComboboxInput
        v-if="searchable"
        class="text-sm"
        :placeholder="`Search ${label.toLowerCase()}`"
        :display-value="() => ''"
        auto-focus
      />
      <ComboboxEmpty v-if="searchable">No {{ label.toLowerCase() }} found.</ComboboxEmpty>
      <ComboboxViewport class="max-h-60">
        <ComboboxItem v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
          <ComboboxItemIndicator>
            <Check />
          </ComboboxItemIndicator>
        </ComboboxItem>
      </ComboboxViewport>
    </ComboboxList>
  </Combobox>
</template>

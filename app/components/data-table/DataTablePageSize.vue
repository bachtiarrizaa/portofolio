<script setup lang="ts">
import { Check, ChevronDown } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
  Combobox,
  ComboboxAnchor,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
  ComboboxTrigger,
  ComboboxViewport,
} from '@/components/ui/combobox'

withDefaults(
  defineProps<{
    options?: number[]
  }>(),
  {
    options: () => [5, 10, 20, 50],
  },
)

const pageSize = defineModel<number>({ default: 10 })
</script>

<template>
  <Combobox v-model="pageSize">
    <ComboboxAnchor as-child>
      <ComboboxTrigger as-child>
        <Button
          variant="outline"
          class="w-20 justify-between font-normal"
          aria-label="Rows per page"
        >
          {{ pageSize }}
          <ChevronDown class="text-muted-foreground" />
        </Button>
      </ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxList class="min-w-20">
      <ComboboxViewport>
        <ComboboxItem v-for="option in options" :key="option" :value="option">
          {{ option }}
          <ComboboxItemIndicator>
            <Check />
          </ComboboxItemIndicator>
        </ComboboxItem>
      </ComboboxViewport>
    </ComboboxList>
  </Combobox>
</template>

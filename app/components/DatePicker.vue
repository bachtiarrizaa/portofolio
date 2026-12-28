<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { type DateValue, getLocalTimeZone, parseDate, today } from '@internationalized/date'
import { CalendarIcon } from '@lucide/vue'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    placeholder?: string
    disabled?: boolean
    clearable?: boolean
    minYear?: number
    maxYear?: number
    class?: HTMLAttributes['class']
  }>(),
  {
    placeholder: 'Pick a date',
    disabled: false,
    clearable: false,
    minYear: 1990,
    maxYear: () => new Date().getFullYear(),
  },
)

const model = defineModel<string | null>({ default: null })

const date = computed({
  get: () => (model.value ? parseDate(model.value) : undefined),
  set: (value: DateValue | undefined) => {
    model.value = value ? value.toString() : null
  },
})

const isOpen = ref(false)

function clear() {
  model.value = null
  isOpen.value = false
}

const shownMonth = shallowRef<DateValue>(date.value ?? today(getLocalTimeZone()))

watch(isOpen, (open) => {
  if (open) shownMonth.value = date.value ?? today(getLocalTimeZone())
})

const monthFormatter = new Intl.DateTimeFormat('en-US', { month: 'short' })

const monthOptions = Array.from({ length: 12 }, (_, index) => ({
  value: index + 1,
  label: monthFormatter.format(new Date(2000, index, 1)),
}))

const yearOptions = computed(() =>
  Array.from({ length: props.maxYear - props.minYear + 1 }, (_, index) => {
    const year = props.maxYear - index
    return { value: year, label: String(year) }
  }),
)
</script>

<template>
  <Popover v-slot="{ close }" v-model:open="isOpen">
    <PopoverTrigger as-child>
      <Button
        v-bind="$attrs"
        type="button"
        variant="outline"
        :disabled="disabled"
        :class="
          cn('w-full justify-start font-normal', !model && 'text-muted-foreground', props.class)
        "
      >
        <CalendarIcon />
        {{ model ? formatDate(model) : placeholder }}
      </Button>
    </PopoverTrigger>
    <PopoverContent class="w-auto p-0" align="start">
      <Calendar
        v-model="date"
        v-model:placeholder="shownMonth"
        initial-focus
        prevent-deselect
        @update:model-value="close"
      >
        <template #calendar-heading="{ date: shown }">
          <div class="flex items-center justify-center gap-1">
            <DatePickerSelect
              :model-value="shown.month"
              :options="monthOptions"
              label="Month"
              @update:model-value="(month) => (shownMonth = shownMonth.set({ month }))"
            />
            <DatePickerSelect
              :model-value="shown.year"
              :options="yearOptions"
              label="Year"
              searchable
              @update:model-value="(year) => (shownMonth = shownMonth.set({ year }))"
            />
          </div>
        </template>
      </Calendar>
      <div v-if="clearable && model" class="border-t p-2">
        <Button type="button" variant="ghost" size="sm" class="w-full" @click="clear">
          Clear date
        </Button>
      </div>
    </PopoverContent>
  </Popover>
</template>

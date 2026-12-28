<script setup lang="ts">
import { Check } from '@lucide/vue'
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper'
import { projectFormSteps } from '../form'

withDefaults(
  defineProps<{
    step: number
    invalidSteps?: number[]
    disabled?: boolean
    showProgress?: boolean
  }>(),
  {
    invalidSteps: () => [],
  },
)

const emit = defineEmits<{
  change: [step: number]
}>()
</script>

<template>
  <Stepper
    :model-value="step"
    :linear="false"
    class="border-b px-4 py-3"
    @update:model-value="(value) => value && emit('change', value)"
  >
    <StepperItem
      v-for="(item, index) in projectFormSteps"
      :key="item.title"
      v-slot="{ state }"
      :step="index + 1"
      :disabled="disabled"
      class="last:flex-none"
      :class="index < projectFormSteps.length - 1 && 'flex-1'"
    >
      <StepperTrigger
        class="focus-visible:ring-ring/50 shrink-0 cursor-pointer flex-row gap-2 outline-none focus-visible:ring-3"
      >
        <StepperIndicator
          class="bg-muted text-muted-foreground group-data-[state=completed]:bg-primary/10 group-data-[state=completed]:text-primary size-7 text-sm font-medium"
          :class="
            invalidSteps.includes(index + 1) &&
            'bg-destructive/10 text-destructive group-data-[state=active]:bg-destructive group-data-[state=completed]:bg-destructive/10 group-data-[state=completed]:text-destructive group-data-[state=active]:text-white'
          "
        >
          <Check
            v-if="showProgress && state === 'completed' && !invalidSteps.includes(index + 1)"
            class="size-4"
            aria-hidden="true"
          />
          <template v-else>{{ index + 1 }}</template>
        </StepperIndicator>
        <StepperTitle
          class="text-sm font-medium"
          :class="[
            state === 'inactive' && 'text-muted-foreground',
            index + 1 !== step && 'max-sm:sr-only',
            invalidSteps.includes(index + 1) && 'text-destructive',
          ]"
        >
          {{ item.title }}
        </StepperTitle>
      </StepperTrigger>
      <StepperSeparator
        v-if="index < projectFormSteps.length - 1"
        class="group-data-[state=completed]:bg-primary/40 bg-border h-px flex-1"
      />
    </StepperItem>
  </Stepper>
</template>

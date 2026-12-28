<script setup lang="ts">
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

defineProps<{
  id: string
  label: string
  value: string | null
  multiline?: boolean
  tall?: boolean
  link?: boolean
}>()
</script>

<template>
  <Field>
    <div class="flex items-center justify-between gap-2">
      <FieldLabel :for="id">{{ label }}</FieldLabel>
      <a
        v-if="link && value"
        :href="value"
        target="_blank"
        rel="noopener noreferrer"
        :aria-label="`Open ${label}`"
        class="text-sm font-semibold text-sky-500"
        >Open</a
      >
    </div>
    <Textarea
      v-if="multiline"
      :id="id"
      :model-value="value ?? ''"
      placeholder="—"
      readonly
      :class="tall && 'min-h-24'"
    />
    <Input v-else :id="id" :model-value="value ?? ''" placeholder="—" readonly />
    <slot />
  </Field>
</template>

<script setup lang="ts">
import { ImagePlus } from '@lucide/vue'
import { imageMimeTypes } from '#shared/schemas/upload'

const props = defineProps<{
  id: string
  label: string
  hint: string
  multiple?: boolean
  disabled?: boolean
  invalid?: boolean
}>()

const emit = defineEmits<{
  select: [files: File[]]
}>()

const input = useTemplateRef<HTMLInputElement>('input')
const isDragging = ref(false)

function selectFiles(files?: FileList | null) {
  if (props.disabled || !files?.length) return

  emit('select', props.multiple ? [...files] : [files[0]!])
}

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  selectFiles(target.files)
  target.value = ''
}

function onDrop(event: DragEvent) {
  isDragging.value = false
  selectFiles(event.dataTransfer?.files)
}
</script>

<template>
  <div>
    <input
      ref="input"
      type="file"
      class="hidden"
      :accept="imageMimeTypes.join(',')"
      :multiple="multiple"
      :disabled="disabled"
      @change="onChange"
    />
    <button
      :id="id"
      type="button"
      class="border-input hover:bg-muted/50 focus-visible:border-ring aria-invalid:border-destructive flex w-full cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed px-4 py-5 text-sm transition-colors outline-none disabled:pointer-events-none disabled:opacity-50"
      :class="isDragging && 'border-primary bg-primary/5'"
      :disabled="disabled"
      :aria-invalid="invalid || undefined"
      @click="input?.click()"
      @dragover.prevent="isDragging = true"
      @dragleave="isDragging = false"
      @drop.prevent="onDrop"
    >
      <ImagePlus class="text-muted-foreground pointer-events-none size-5" aria-hidden="true" />
      <span class="pointer-events-none font-medium">{{ label }}</span>
      <span class="text-muted-foreground pointer-events-none text-xs">{{ hint }}</span>
    </button>
  </div>
</template>

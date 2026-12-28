<script setup lang="ts">
import { FileText, LoaderCircle, Upload, X } from '@lucide/vue'
import { useObjectUrl } from '@vueuse/core'
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '@/components/ui/attachment'
import { Button } from '@/components/ui/button'
import { FieldDescription, FieldError } from '@/components/ui/field'
import { uploadMimeTypes } from '#shared/schemas/upload'

const props = defineProps<{
  id: string
  fileName: string
  disabled?: boolean
  uploading?: boolean
  errors?: string[]
}>()

const file = defineModel<File | null>('file', { default: null })
const path = defineModel<string | null>('path', { default: null })

const { allowedMimeTypes, maxSizeMb } = useUpload()

const input = useTemplateRef<HTMLInputElement>('input')
const fileUrl = useObjectUrl(file)

const extension = computed(() => {
  if (!file.value) return path.value?.split('.').pop() ?? ''

  return (
    Object.entries(uploadMimeTypes).find(([, mimeType]) => mimeType === file.value?.type)?.[0] ?? ''
  )
})

const imageUrl = computed(() =>
  ['jpg', 'png', 'webp'].includes(extension.value) ? (fileUrl.value ?? path.value) : null,
)

const title = computed(() => file.value?.name ?? props.fileName)

const description = computed(() => {
  if (props.uploading) return 'Uploading…'

  return [extension.value.toUpperCase(), file.value && formatFileSize(file.value.size)]
    .filter(Boolean)
    .join(' · ')
})

const state = computed(() => {
  if (props.uploading) return 'uploading'

  return props.errors?.length ? 'error' : 'done'
})

function onSelect(event: Event) {
  const target = event.target as HTMLInputElement
  const selected = target.files?.[0]
  target.value = ''

  if (selected) file.value = selected
}

function remove() {
  file.value = null
  path.value = null
}
</script>

<template>
  <input
    ref="input"
    type="file"
    class="hidden"
    :accept="allowedMimeTypes.join(',')"
    :disabled="disabled"
    @change="onSelect"
  />

  <Attachment v-if="file || path" :state="state" class="w-full">
    <AttachmentMedia :variant="imageUrl ? 'image' : 'icon'">
      <LoaderCircle v-if="uploading" class="animate-spin" aria-hidden="true" />
      <img v-else-if="imageUrl" :src="imageUrl" alt="" />
      <FileText v-else aria-hidden="true" />
    </AttachmentMedia>
    <AttachmentContent>
      <AttachmentTitle>{{ title }}</AttachmentTitle>
      <AttachmentDescription>{{ description }}</AttachmentDescription>
    </AttachmentContent>
    <AttachmentActions>
      <AttachmentAction
        type="button"
        class="text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20"
        :disabled="disabled"
        :aria-label="`Remove ${title}`"
        @click="remove"
      >
        <X />
      </AttachmentAction>
    </AttachmentActions>
    <AttachmentTrigger
      v-if="!file && path"
      as="a"
      :href="path"
      target="_blank"
      rel="noopener noreferrer"
      :aria-label="`Open ${title}`"
    />
  </Attachment>

  <Button
    v-else
    :id="id"
    type="button"
    variant="outline"
    class="text-muted-foreground w-full justify-start font-normal"
    :disabled="disabled"
    :aria-invalid="!!errors?.length || undefined"
    @click="input?.click()"
  >
    <Upload />
    Choose file
  </Button>

  <FieldDescription>PDF, JPG, PNG, or WebP. Max {{ maxSizeMb }} MB.</FieldDescription>
  <FieldError :errors="errors" />
</template>

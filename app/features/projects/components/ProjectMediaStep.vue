<script setup lang="ts">
import type { FieldErrors } from '#shared/types/api'
import { ArrowLeft, ArrowRight, X } from '@lucide/vue'
import { MAX_PROJECT_IMAGES } from '#shared/schemas/project'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { PickImages } from '../composables/useImagePicker'
import type { ProjectFormValues } from '../form'
import ImageDropzone from './ImageDropzone.vue'

const props = defineProps<{
  errors: FieldErrors
  disabled: boolean
  pickImages: PickImages
}>()

const form = defineModel<ProjectFormValues>('form', { required: true })

const { maxSizeMb } = useUpload()

const hint = `JPG, PNG, or WebP. Max ${maxSizeMb} MB.`

const coverErrors = ref<string[]>([])
const galleryErrors = ref<string[]>([])

const remaining = computed(() => MAX_PROJECT_IMAGES - form.value.images.length)

function onSelectCover(files: File[]) {
  const { images, errors } = props.pickImages(files)
  coverErrors.value = errors
  if (images[0]) form.value.coverImage = images[0]
}

function onSelectGallery(files: File[]) {
  const { images, errors } = props.pickImages(files)
  const added = images.slice(0, remaining.value)

  if (added.length < images.length) {
    errors.push(`Only ${MAX_PROJECT_IMAGES} images are allowed, so some were not added`)
  }

  galleryErrors.value = errors
  form.value.images.push(
    ...added.map((image) => ({ ...image, key: crypto.randomUUID(), caption: '' })),
  )
}

function moveImage(index: number, offset: -1 | 1) {
  form.value.images.splice(index + offset, 0, ...form.value.images.splice(index, 1))
}

function removeImage(index: number) {
  form.value.images.splice(index, 1)
  galleryErrors.value = []
}
</script>

<template>
  <FieldGroup class="gap-6">
    <Field :data-invalid="!!(coverErrors.length || errors.coverImage) || undefined">
      <FieldLabel for="project-cover">Cover image</FieldLabel>
      <div v-if="form.coverImage" class="relative">
        <img
          :src="form.coverImage.url"
          alt="Cover preview"
          class="bg-muted aspect-video max-h-56 w-full rounded-lg border object-contain"
        />
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          class="absolute top-2 right-2"
          aria-label="Remove cover image"
          :disabled="disabled"
          @click="form.coverImage = null"
        >
          <X />
        </Button>
      </div>
      <ImageDropzone
        v-else
        id="project-cover"
        label="Click to upload or drag an image here"
        :hint="hint"
        :disabled="disabled"
        :invalid="!!(coverErrors.length || errors.coverImage)"
        @select="onSelectCover"
      />
      <FieldError :errors="[...coverErrors, ...(errors.coverImage ?? [])]" />
    </Field>

    <Field :data-invalid="!!(galleryErrors.length || errors.images) || undefined">
      <FieldLabel for="project-gallery">
        Gallery
        <span class="text-muted-foreground font-normal">
          {{ form.images.length }} of {{ MAX_PROJECT_IMAGES }}
        </span>
      </FieldLabel>
      <ul v-if="form.images.length" class="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <li v-for="(image, index) in form.images" :key="image.key" class="grid gap-2">
          <div class="relative">
            <img
              :src="image.url"
              :alt="image.caption || `Gallery image ${index + 1}`"
              class="bg-muted aspect-video w-full rounded-lg border object-cover"
            />
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              class="absolute top-1 right-1"
              :aria-label="`Remove image ${index + 1}`"
              :disabled="disabled"
              @click="removeImage(index)"
            >
              <X />
            </Button>
            <div v-if="form.images.length > 1" class="absolute right-1 bottom-1 flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                :aria-label="`Move image ${index + 1} earlier`"
                :disabled="disabled || index === 0"
                @click="moveImage(index, -1)"
              >
                <ArrowLeft />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                :aria-label="`Move image ${index + 1} later`"
                :disabled="disabled || index === form.images.length - 1"
                @click="moveImage(index, 1)"
              >
                <ArrowRight />
              </Button>
            </div>
          </div>
          <Input
            v-model="image.caption"
            placeholder="Caption"
            maxlength="150"
            :aria-label="`Caption for image ${index + 1}`"
            :disabled="disabled"
          />
        </li>
      </ul>
      <ImageDropzone
        v-if="remaining > 0"
        id="project-gallery"
        label="Click to add images or drag them here"
        :hint="hint"
        multiple
        :disabled="disabled"
        :invalid="!!(galleryErrors.length || errors.images)"
        @select="onSelectGallery"
      />
      <FieldError :errors="[...galleryErrors, ...(errors.images ?? [])]" />
    </Field>
  </FieldGroup>
</template>

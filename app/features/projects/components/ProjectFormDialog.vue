<script setup lang="ts">
import type { ProjectListItem, ProjectResponse } from '#shared/types/project'
import { LoaderCircle } from '@lucide/vue'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useImagePicker } from '../composables/useImagePicker'
import { useProjectForm } from '../composables/useProjectForm'
import { useProjectMutations } from '../composables/useProjectMutations'
import { useSkillOptions } from '../composables/useSkillOptions'
import type { ProjectFormImage } from '../form'
import ProjectDetailsStep from './ProjectDetailsStep.vue'
import ProjectMediaStep from './ProjectMediaStep.vue'
import ProjectPublishStep from './ProjectPublishStep.vue'
import ProjectStepper from './ProjectStepper.vue'
import ProjectStoryStep from './ProjectStoryStep.vue'

const props = defineProps<{
  project: ProjectListItem | null
}>()

const emit = defineEmits<{
  created: []
  updated: []
}>()

const open = defineModel<boolean>('open', { default: false })

const { getProject, uploadImage, createProject, updateProject } = useProjectMutations()
const {
  categories,
  isLoading: skillsLoading,
  hasError: skillsError,
  fetchSkillOptions,
} = useSkillOptions()

const { pickImages, releaseImages } = useImagePicker()
const uploadedPaths = new Map<File, string>()

const loadedProject = ref<ProjectResponse | null>(null)
const isLoadingProject = ref(false)
const isDiscardOpen = ref(false)
const body = useTemplateRef<HTMLElement>('body')
let latestOpen = 0

const isEdit = computed(() => !!props.project)

const {
  form,
  step,
  fieldErrors,
  isSubmitting,
  isLastStep,
  isDirty,
  invalidSteps,
  reset,
  goToStep,
  submit,
} = useProjectForm(async ({ coverImage, images, ...data }) => {
  const body = {
    ...data,
    coverImage: coverImage && (await getImagePath(coverImage, 'coverImage')),
    images: [] as { image: string; caption: string | null }[],
  }

  for (const image of images) {
    body.images.push({ image: await getImagePath(image, 'images'), caption: image.caption })
  }

  const response = props.project
    ? await updateProject(props.project.id, body)
    : await createProject(body)

  notify.success(response.message)
  open.value = false

  if (props.project) emit('updated')
  else emit('created')
})

watch(open, async (value) => {
  const request = ++latestOpen
  isLoadingProject.value = false
  releaseImages()
  uploadedPaths.clear()
  if (!value) return

  loadedProject.value = null
  reset()
  fetchSkillOptions()

  if (!props.project) return

  isLoadingProject.value = true

  try {
    const response = await getProject(props.project.id)
    if (request !== latestOpen) return

    loadedProject.value = response.data
    reset(response.data)
    isLoadingProject.value = false
  } catch (error) {
    if (request !== latestOpen) return

    notify.error(toApiError(error)?.message ?? 'Failed to load the project. Please try again.')
    open.value = false
  }
})

async function getImagePath({ file, path }: ProjectFormImage, field: 'coverImage' | 'images') {
  if (!file) return path!

  try {
    const uploadedPath = uploadedPaths.get(file) ?? (await uploadImage(file))
    uploadedPaths.set(file, uploadedPath)

    return uploadedPath
  } catch (error) {
    const apiError = toApiError(error)
    if (!apiError?.errors?.file) throw error

    const errors = { [field]: apiError.errors.file.map((message) => `${file.name}: ${message}`) }
    throw Object.assign(new Error(apiError.message), { data: { ...apiError, errors } })
  }
}

watch(step, () => body.value?.scrollTo({ top: 0 }))

function onOpenChange(value: boolean) {
  if (value || isSubmitting.value) return

  if (isDirty.value) isDiscardOpen.value = true
  else open.value = false
}

function onDiscard() {
  isDiscardOpen.value = false
  open.value = false
}

function onSubmit() {
  if (!isLoadingProject.value && !isSubmitting.value) submit()
}

function ignoreDoubleClick(event: MouseEvent) {
  if (event.detail > 1) event.preventDefault()
}
</script>

<template>
  <Dialog :open="open" @update:open="onOpenChange">
    <DialogContent
      class="flex flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
      @dragover.prevent
      @drop.prevent
    >
      <DialogHeader class="border-b p-4 pr-12">
        <DialogTitle>{{ isEdit ? 'Edit project' : 'Add project' }}</DialogTitle>
        <DialogDescription>
          Only the title is required. You can fill in the rest later.
        </DialogDescription>
      </DialogHeader>

      <ProjectStepper
        :step="step"
        :invalid-steps="invalidSteps"
        :disabled="isLoadingProject || isSubmitting"
        show-progress
        @change="goToStep"
      />

      <form class="flex min-h-0 flex-col" novalidate @submit.prevent="onSubmit">
        <div ref="body" class="min-h-0 shrink basis-[26rem] overflow-y-auto p-4">
          <div v-if="isLoadingProject" class="grid gap-4" role="status">
            <span class="sr-only">Loading project</span>
            <Skeleton v-for="index in 5" :key="index" class="h-12 w-full" />
          </div>
          <ProjectDetailsStep
            v-else-if="step === 1"
            v-model:form="form"
            :errors="fieldErrors"
            :disabled="isSubmitting"
            :categories="categories"
            :project="loadedProject"
            :skills-loading="skillsLoading"
            :skills-error="skillsError"
          />
          <ProjectStoryStep
            v-else-if="step === 2"
            v-model:form="form"
            :errors="fieldErrors"
            :disabled="isSubmitting"
          />
          <ProjectMediaStep
            v-else-if="step === 3"
            v-model:form="form"
            :errors="fieldErrors"
            :disabled="isSubmitting"
            :pick-images="pickImages"
          />
          <ProjectPublishStep
            v-else
            v-model:form="form"
            :errors="fieldErrors"
            :disabled="isSubmitting"
          />
        </div>

        <DialogFooter class="mx-0 mb-0 flex-row justify-end">
          <Button
            v-if="step === 1"
            type="button"
            variant="outline"
            :disabled="isSubmitting"
            @click="onOpenChange(false)"
          >
            Cancel
          </Button>
          <Button
            v-else
            type="button"
            variant="outline"
            :disabled="isSubmitting"
            @click="goToStep(step - 1)"
          >
            Back
          </Button>
          <Button
            type="submit"
            class="relative"
            :disabled="isLoadingProject || isSubmitting"
            :aria-busy="isSubmitting"
            @click="ignoreDoubleClick"
          >
            <span :class="{ invisible: isSubmitting }">{{ isLastStep ? 'Save' : 'Next' }}</span>
            <template v-if="isSubmitting">
              <LoaderCircle class="absolute animate-spin" aria-hidden="true" />
              <span class="sr-only">Saving</span>
            </template>
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>

  <AlertDialog v-model:open="isDiscardOpen">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Discard changes?</AlertDialogTitle>
        <AlertDialogDescription>
          Your changes to this project have not been saved.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Keep editing</AlertDialogCancel>
        <Button class="bg-destructive hover:bg-destructive/90 text-white" @click="onDiscard">
          Discard
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup lang="ts">
import type { ProjectListItem, ProjectResponse } from '#shared/types/project'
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
import { useProjectMutations } from '../composables/useProjectMutations'
import { projectFormSteps } from '../form'
import ProjectDetailView from './ProjectDetailView.vue'
import ProjectStepper from './ProjectStepper.vue'

const props = defineProps<{
  project: ProjectListItem | null
}>()

const emit = defineEmits<{
  edit: [project: ProjectListItem]
}>()

const open = defineModel<boolean>('open', { default: false })

const { getProject } = useProjectMutations()

const detail = ref<ProjectResponse | null>(null)
const step = ref(1)
const body = useTemplateRef<HTMLElement>('body')
let latestOpen = 0

watch(open, async (value) => {
  const request = ++latestOpen
  if (!value || !props.project) return

  detail.value = null
  step.value = 1

  try {
    const response = await getProject(props.project.id)
    if (request === latestOpen) detail.value = response.data
  } catch (error) {
    if (request !== latestOpen) return

    notify.error(toApiError(error)?.message ?? 'Failed to load the project. Please try again.')
    open.value = false
  }
})

watch(step, () => body.value?.scrollTo({ top: 0 }))

function onBack() {
  if (step.value === 1) open.value = false
  else step.value--
}

function onNext() {
  if (step.value < projectFormSteps.length) {
    step.value++
    return
  }

  open.value = false
  if (props.project) emit('edit', props.project)
}

function onNextClick(event: MouseEvent) {
  if (event.detail <= 1) onNext()
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="flex flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
      <DialogHeader class="border-b p-4 pr-12">
        <DialogTitle class="wrap-anywhere">{{ project?.title }}</DialogTitle>
        <DialogDescription>{{ project?.role ?? 'Project details' }}</DialogDescription>
      </DialogHeader>

      <ProjectStepper :step="step" @change="(value) => (step = value)" />

      <div ref="body" class="min-h-0 shrink basis-[26rem] overflow-y-auto p-4">
        <ProjectDetailView v-if="detail" :project="detail" :step="step" />
        <div v-else class="grid gap-4" role="status">
          <span class="sr-only">Loading project</span>
          <Skeleton v-for="index in 5" :key="index" class="h-12 w-full" />
        </div>
      </div>

      <DialogFooter class="mx-0 mb-0 flex-row justify-end">
        <Button type="button" variant="outline" @click="onBack">
          {{ step === 1 ? 'Close' : 'Back' }}
        </Button>
        <Button type="button" @click="onNextClick">
          {{ step === projectFormSteps.length ? 'Edit' : 'Next' }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

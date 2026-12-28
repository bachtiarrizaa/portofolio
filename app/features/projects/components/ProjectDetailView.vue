<script setup lang="ts">
import type { ProjectResponse } from '#shared/types/project'
import { Badge } from '@/components/ui/badge'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import ProjectDetailField from './ProjectDetailField.vue'

defineProps<{
  project: ProjectResponse
  step: number
}>()
</script>

<template>
  <FieldGroup v-if="step === 1" class="gap-4">
    <div class="grid gap-4 sm:grid-cols-2">
      <ProjectDetailField id="project-detail-title" label="Title" :value="project.title">
        <FieldDescription class="break-all">/projects/{{ project.slug }}</FieldDescription>
      </ProjectDetailField>
      <ProjectDetailField id="project-detail-role" label="Role" :value="project.role" />
    </div>
    <ProjectDetailField
      id="project-detail-summary"
      label="Summary"
      :value="project.summary"
      multiline
    />
    <Field>
      <FieldTitle>Skills</FieldTitle>
      <div
        class="border-input flex min-h-8 flex-wrap items-center gap-1 rounded-lg border px-1.5 py-1"
      >
        <Badge v-for="skill in project.skills" :key="skill.id" variant="secondary">
          {{ skill.name }}
        </Badge>
        <span v-if="!project.skills.length" class="text-muted-foreground px-1 text-sm">—</span>
      </div>
    </Field>
    <div class="grid gap-4 sm:grid-cols-2">
      <ProjectDetailField
        id="project-detail-started"
        label="Started"
        :value="project.startedOn && formatDate(project.startedOn)"
      />
      <ProjectDetailField
        id="project-detail-finished"
        label="Finished"
        :value="
          project.finishedOn ? formatDate(project.finishedOn) : project.startedOn && 'Present'
        "
      />
    </div>
  </FieldGroup>

  <FieldGroup v-else-if="step === 2" class="gap-4">
    <ProjectDetailField
      id="project-detail-problem"
      label="Problem"
      :value="project.problem"
      multiline
      tall
    />
    <ProjectDetailField
      id="project-detail-solution"
      label="Solution"
      :value="project.solution"
      multiline
      tall
    />
    <ProjectDetailField
      id="project-detail-result"
      label="Result"
      :value="project.result"
      multiline
      tall
    />
  </FieldGroup>

  <FieldGroup v-else-if="step === 3" class="gap-6">
    <Field>
      <FieldTitle>Cover image</FieldTitle>
      <a
        v-if="project.coverImage"
        :href="project.coverImage"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open cover image"
      >
        <img
          :src="project.coverImage"
          alt=""
          class="bg-muted aspect-video max-h-56 w-full rounded-lg border object-contain"
        />
      </a>
      <p
        v-else
        class="border-input text-muted-foreground rounded-lg border border-dashed py-6 text-center text-sm"
      >
        No cover image
      </p>
    </Field>
    <Field>
      <FieldTitle>Gallery</FieldTitle>
      <ul v-if="project.images.length" class="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <li v-for="(image, index) in project.images" :key="image.id">
          <a
            :href="image.image"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="`Open ${image.caption ?? `gallery image ${index + 1}`}`"
          >
            <img
              :src="image.image"
              alt=""
              class="bg-muted aspect-video w-full rounded-lg border object-cover"
            />
          </a>
          <p v-if="image.caption" class="text-muted-foreground mt-1 text-xs wrap-anywhere">
            {{ image.caption }}
          </p>
        </li>
      </ul>
      <p
        v-else
        class="border-input text-muted-foreground rounded-lg border border-dashed py-6 text-center text-sm"
      >
        No gallery images
      </p>
    </Field>
  </FieldGroup>

  <FieldGroup v-else class="gap-4">
    <div class="grid gap-4 sm:grid-cols-2">
      <ProjectDetailField id="project-detail-demo" label="Demo URL" :value="project.demoUrl" link />
      <ProjectDetailField
        id="project-detail-repo"
        label="Repository URL"
        :value="project.repoUrl"
        link
      />
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel for="project-detail-published">Published</FieldLabel>
          <FieldDescription>Visible to everyone on your portfolio.</FieldDescription>
        </FieldContent>
        <Switch
          id="project-detail-published"
          :model-value="project.isPublished"
          disabled
          class="data-disabled:cursor-default data-disabled:opacity-100"
        />
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel for="project-detail-featured">Featured</FieldLabel>
          <FieldDescription>Shown on the landing page once published.</FieldDescription>
        </FieldContent>
        <Switch
          id="project-detail-featured"
          :model-value="project.isFeatured"
          disabled
          class="data-disabled:cursor-default data-disabled:opacity-100"
        />
      </Field>
    </div>
  </FieldGroup>
</template>

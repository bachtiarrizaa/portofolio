import type { ProjectResponse } from '#shared/types/project'
import {
  hasValidProjectDates,
  invalidProjectDates,
  MAX_PROJECT_IMAGES,
  projectSchema,
} from '#shared/schemas/project'
import { z } from 'zod'

const { title, role, summary, startedOn, finishedOn, demoUrl, repoUrl, skillIds } =
  projectSchema.shape

const optionalText = z.string().transform((value) => value.trim() || null)

const formImage = z.object({
  file: z.custom<File | null>(),
  path: z.string().nullable(),
  url: z.string(),
})

export const projectFormSchema = z
  .object({
    title,
    role: optionalText.pipe(role.unwrap()),
    summary: optionalText.pipe(summary.unwrap()),
    skillIds: skillIds.unwrap(),
    startedOn: startedOn.unwrap(),
    finishedOn: finishedOn.unwrap(),
    problem: optionalText,
    solution: optionalText,
    result: optionalText,
    coverImage: formImage.nullable(),
    images: z
      .array(formImage.extend({ key: z.string(), caption: optionalText }))
      .max(MAX_PROJECT_IMAGES, `Up to ${MAX_PROJECT_IMAGES} images`),
    demoUrl: optionalText.pipe(demoUrl.unwrap()),
    repoUrl: optionalText.pipe(repoUrl.unwrap()),
    isPublished: z.boolean(),
    isFeatured: z.boolean(),
  })
  .refine(hasValidProjectDates, invalidProjectDates)

export type ProjectFormValues = z.input<typeof projectFormSchema>
export type ProjectFormImage = z.infer<typeof formImage>

export const projectFormSteps: { title: string; fields: (keyof ProjectFormValues)[] }[] = [
  {
    title: 'Details',
    fields: ['title', 'role', 'summary', 'skillIds', 'startedOn', 'finishedOn'],
  },
  { title: 'Story', fields: ['problem', 'solution', 'result'] },
  { title: 'Media', fields: ['coverImage', 'images'] },
  { title: 'Publish', fields: ['demoUrl', 'repoUrl', 'isPublished', 'isFeatured'] },
]

export function toProjectFormValues(project?: ProjectResponse | null): ProjectFormValues {
  return {
    title: project?.title ?? '',
    role: project?.role ?? '',
    summary: project?.summary ?? '',
    skillIds: project?.skills.map((skill) => skill.id) ?? [],
    startedOn: project?.startedOn ?? null,
    finishedOn: project?.finishedOn ?? null,
    problem: project?.problem ?? '',
    solution: project?.solution ?? '',
    result: project?.result ?? '',
    coverImage: project?.coverImage
      ? { file: null, path: project.coverImage, url: project.coverImage }
      : null,
    images:
      project?.images.map(({ id, image, caption }) => ({
        key: id,
        file: null,
        path: image,
        url: image,
        caption: caption ?? '',
      })) ?? [],
    demoUrl: project?.demoUrl ?? '',
    repoUrl: project?.repoUrl ?? '',
    isPublished: project?.isPublished ?? false,
    isFeatured: project?.isFeatured ?? false,
  }
}

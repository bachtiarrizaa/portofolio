import { z } from 'zod'
import { skillResponseSchema } from './skill'
import { projectImagePathSchema } from './upload'

export const MAX_PROJECT_IMAGES = 10

const projectImageSchema = z.object({
  image: projectImagePathSchema,
  caption: z.string().trim().max(150).nullable().default(null),
})

const optionalUrl = (message: string) =>
  z
    .url({ protocol: /^https?$/, error: message })
    .nullable()
    .default(null)

export const hasValidProjectDates = (project: {
  startedOn: string | null
  finishedOn: string | null
}) => !project.startedOn || !project.finishedOn || project.finishedOn >= project.startedOn

export const invalidProjectDates = {
  path: ['finishedOn'],
  message: 'Finish date must be on or after start date',
}

export const projectSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required').max(150),
    role: z.string().trim().max(100).nullable().default(null),
    summary: z.string().trim().max(300).nullable().default(null),
    problem: z.string().trim().nullable().default(null),
    solution: z.string().trim().nullable().default(null),
    result: z.string().trim().nullable().default(null),
    coverImage: projectImagePathSchema.nullable().default(null),
    images: z
      .array(projectImageSchema)
      .max(MAX_PROJECT_IMAGES, `Up to ${MAX_PROJECT_IMAGES} images`)
      .default([]),
    startedOn: z.iso.date('Start date must be YYYY-MM-DD').nullable().default(null),
    finishedOn: z.iso.date('Finish date must be YYYY-MM-DD').nullable().default(null),
    demoUrl: optionalUrl('Demo URL must be a valid URL'),
    repoUrl: optionalUrl('Repository URL must be a valid URL'),
    isPublished: z.boolean().default(false),
    isFeatured: z.boolean().default(false),
    skillIds: z.array(z.uuid()).default([]),
  })
  .refine(hasValidProjectDates, invalidProjectDates)

export const projectFeaturedSchema = z.object({
  isFeatured: z.boolean(),
})

export const projectPublishedSchema = z.object({
  isPublished: z.boolean(),
})

export const projectListItemSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  role: z.string().nullable(),
  coverImage: z.string().nullable(),
  startedOn: z.iso.date().nullable(),
  finishedOn: z.iso.date().nullable(),
  demoUrl: z.string().nullable(),
  repoUrl: z.string().nullable(),
  isFeatured: z.boolean(),
  isPublished: z.boolean(),
  skills: z.array(skillResponseSchema),
})

export const projectResponseSchema = projectListItemSchema.extend({
  slug: z.string(),
  summary: z.string().nullable(),
  problem: z.string().nullable(),
  solution: z.string().nullable(),
  result: z.string().nullable(),
  images: z.array(
    z.object({
      id: z.uuid(),
      image: z.string(),
      caption: z.string().nullable(),
    }),
  ),
})

import { z } from 'zod'
import { skillResponseSchema } from './skill'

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

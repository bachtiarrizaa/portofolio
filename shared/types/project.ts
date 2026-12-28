import type { z } from 'zod'
import type {
  projectFeaturedSchema,
  projectListItemSchema,
  projectPublishedSchema,
  projectResponseSchema,
  projectSchema,
} from '../schemas/project'

export type CreateProjectDto = z.infer<typeof projectSchema>
export type UpdateProjectDto = CreateProjectDto
export type UpdateProjectFeaturedDto = z.infer<typeof projectFeaturedSchema>
export type UpdateProjectPublishedDto = z.infer<typeof projectPublishedSchema>

export type ProjectListItem = z.infer<typeof projectListItemSchema>
export type ProjectResponse = z.infer<typeof projectResponseSchema>

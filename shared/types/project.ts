import type { z } from 'zod'
import type {
  projectFeaturedSchema,
  projectListItemSchema,
  projectPublishedSchema,
} from '../schemas/project'

export type UpdateProjectFeaturedDto = z.infer<typeof projectFeaturedSchema>
export type UpdateProjectPublishedDto = z.infer<typeof projectPublishedSchema>

export type ProjectListItem = z.infer<typeof projectListItemSchema>

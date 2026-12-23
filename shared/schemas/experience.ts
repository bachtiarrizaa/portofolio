import { z } from 'zod'

export const experienceSchema = z
  .object({
    company: z.string().trim().min(1, 'Company name is required').max(150),
    position: z.string().trim().min(1, 'Position name is required').max(150),
    location: z.string().trim().nullable().default(null),
    description: z.string().trim().nullable().default(null),
    startedOn: z.iso.date({
      error: (issue) => (issue.input ? 'Start date must be YYYY-MM-DD' : 'Start date is required'),
    }),
    endedOn: z.iso.date('End date must be YYYY-MM-DD').nullable().default(null),
  })
  .refine((data) => !data.endedOn || data.endedOn >= data.startedOn, {
    path: ['endedOn'],
    message: 'End date must be on or after start date',
  })

export const experienceResponseSchema = z.object({
  id: z.uuid(),
  company: z.string(),
  position: z.string(),
  location: z.string().nullable(),
  description: z.string().nullable(),
  startedOn: z.iso.date(),
  endedOn: z.iso.date().nullable(),
})

import z from 'zod'

export const educationSchema = z
  .object({
    institution: z.string().trim().min(1, 'Institution name is required').max(150),
    degree: z.string().trim().max(100).nullable().default(null),
    fieldOfStudy: z.string().trim().max(100).nullable().default(null),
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

export const educationResponseSchema = z.object({
  id: z.uuid(),
  institution: z.string(),
  degree: z.string().nullable(),
  fieldOfStudy: z.string().nullable(),
  description: z.string().nullable(),
  startedOn: z.iso.date(),
  endedOn: z.iso.date().nullable(),
})

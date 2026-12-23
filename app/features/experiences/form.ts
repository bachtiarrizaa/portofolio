import type { ExperienceResponse } from '#shared/types/experience'
import { experienceSchema } from '#shared/schemas/experience'
import { z } from 'zod'

const { position, company, startedOn } = experienceSchema.shape

const optionalText = z
  .string()
  .trim()
  .transform((value) => value || null)

export const experienceFormSchema = z
  .object({
    position,
    company,
    location: optionalText,
    startedOn: z
      .string()
      .nullable()
      .transform((value) => value ?? '')
      .pipe(startedOn),
    endedOn: z.string().nullable(),
    isCurrent: z.boolean(),
    description: optionalText,
  })
  .refine((form) => form.isCurrent || !!form.endedOn, {
    path: ['endedOn'],
    message: 'End date is required',
  })
  .refine((form) => form.isCurrent || !form.endedOn || form.endedOn >= form.startedOn, {
    path: ['endedOn'],
    message: 'End date must be on or after start date',
  })
  .transform(({ isCurrent, ...form }) => ({
    ...form,
    endedOn: isCurrent ? null : form.endedOn,
  }))

export type ExperienceFormValues = z.input<typeof experienceFormSchema>

export function toExperienceFormValues(
  experience?: ExperienceResponse | null,
): ExperienceFormValues {
  return {
    position: experience?.position ?? '',
    company: experience?.company ?? '',
    location: experience?.location ?? '',
    startedOn: experience?.startedOn ?? null,
    endedOn: experience?.endedOn ?? null,
    isCurrent: !!experience && !experience.endedOn,
    description: experience?.description ?? '',
  }
}

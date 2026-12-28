import type { EducationResponse } from '#shared/types/education'
import { educationSchema } from '#shared/schemas/education'
import { z } from 'zod'

const { institution, degree, fieldOfStudy, description, startedOn } = educationSchema.shape

const emptyToNull = (value: string) => value.trim() || null

export const educationFormSchema = z
  .object({
    institution,
    degree: z.string().transform(emptyToNull).pipe(degree.unwrap()),
    fieldOfStudy: z.string().transform(emptyToNull).pipe(fieldOfStudy.unwrap()),
    startedOn: z
      .string()
      .nullable()
      .transform((value) => value ?? '')
      .pipe(startedOn),
    endedOn: z.string().nullable(),
    isCurrent: z.boolean(),
    description: z.string().transform(emptyToNull).pipe(description.unwrap()),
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

export type EducationFormValues = z.input<typeof educationFormSchema>

export function toEducationFormValues(education?: EducationResponse | null): EducationFormValues {
  return {
    institution: education?.institution ?? '',
    degree: education?.degree ?? '',
    fieldOfStudy: education?.fieldOfStudy ?? '',
    startedOn: education?.startedOn ?? null,
    endedOn: education?.endedOn ?? null,
    isCurrent: !!education && !education.endedOn,
    description: education?.description ?? '',
  }
}
